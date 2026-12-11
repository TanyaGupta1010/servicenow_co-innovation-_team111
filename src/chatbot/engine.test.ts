import { describe, expect, it } from 'vitest';
import {
  calculateDepartment,
  classifyConcern,
  createInitialChatSession,
  detectIntent,
  generateResponse,
  handleFollowUp,
  markSessionSubmitted,
} from './engine';
import { generateNextCaseId } from '../services/caseStore';
import { INITIAL_CASES } from '../data/sampleData';

describe('CampusConnect Conversational Routing Engine', () => {
  it('handles Riya scholarship disbursement scenario accurately', () => {
    const input =
      'My scholarship has been approved, but the amount has not been credited to my account.';
    const detection = detectIntent(input);
    expect(detection.topIntent.intent).toBe('scholarship_disbursement');
    expect(detection.topIntent.category).toBe('Scholarships & Financial Aid');
    expect(calculateDepartment(detection)).toBe('Finance Department');

    const session = createInitialChatSession();
    const step1 = generateResponse(session, input);
    expect(step1.error).toBeUndefined();
    expect(step1.nextState.stage).toBe('awaiting_details');
    const lastReply = step1.nextState.messages[step1.nextState.messages.length - 1];
    expect(lastReply.text).toContain(
      "I understand that your scholarship has been approved, but the amount hasn't reached your account yet."
    );
    expect(lastReply.classificationPreview?.category).toBe('Scholarships & Financial Aid');

    const step2 = handleFollowUp(step1.nextState, 'Merit scholarship approved on 18 Nov');
    expect(step2.stage).toBe('awaiting_confirmation');
    const summaryMsg = step2.messages[step2.messages.length - 1];
    expect(summaryMsg.summaryDraft?.originalConcern).toBe(input);
    expect(summaryMsg.summaryDraft?.additionalDetails).toContain('Merit scholarship');

    const step3 = generateResponse(step2, 'Confirm & Submit Case');
    expect(step3.shouldCreateCase).toBeDefined();
    expect(step3.shouldCreateCase?.category).toBe('Scholarships & Financial Aid');

    const finalState = markSessionSubmitted(step3.nextState, 'CC-1043', 'Finance Department');
    expect(finalState.stage).toBe('submitted');
    expect(finalState.messages[finalState.messages.length - 1].createdCaseId).toBe('CC-1043');
  });

  it('routes scholarship eligibility/status to Scholarship Office', () => {
    const res = classifyConcern('I want to check my state scholarship renewal application status');
    expect(res.category).toBe('Scholarships & Financial Aid');
    expect(res.department).toBe('Scholarship Office');
  });

  it('routes fee payment, duplicate payment, and receipt queries to Finance Department', () => {
    expect(
      classifyConcern('My tuition fee payment was deducted via UPI but portal is not updated')
        .department
    ).toBe('Finance Department');
    expect(classifyConcern('I was charged twice for semester fee and need a refund').category).toBe(
      'Fee & Payments'
    );
    expect(classifyConcern('My fee receipt was not generated after payment').department).toBe(
      'Finance Department'
    );
  });

  it('routes academic queries (exam form, marks, attendance) to Academic Office', () => {
    expect(classifyConcern('Unable to submit exam form due to prerequisite error').department).toBe(
      'Academic Office'
    );
    expect(classifyConcern('My internal marks are not updated in the grade sheet').category).toBe(
      'Academics & Examinations'
    );
    expect(classifyConcern('There is an attendance discrepancy in my lab course').department).toBe(
      'Academic Office'
    );
  });

  it('routes hostel queries to Hostel Administration', () => {
    expect(classifyConcern('Water pipe leakage and broken geyser in hostel room').department).toBe(
      'Hostel Administration'
    );
    expect(classifyConcern('Need hostel room allocation change and mess complaint').category).toBe(
      'Hostel & Accommodation'
    );
  });

  it('routes IT queries to IT Support', () => {
    expect(classifyConcern('Unable to login to student portal after password reset').department).toBe(
      'IT Support'
    );
    expect(classifyConcern('Campus Wi-Fi connectivity keeps dropping in library').category).toBe(
      'IT & Technical Support'
    );
  });

  it('routes ID card and student activities to Student Affairs', () => {
    expect(classifyConcern('My student ID card is damaged and needs replacement').department).toBe(
      'Student Affairs'
    );
  });

  it('handles ambiguous input by asking a clarifying question', () => {
    const session = createInitialChatSession();
    const res = generateResponse(session, 'There is an issue with my account');
    expect(res.nextState.stage).toBe('clarifying');
    const last = res.nextState.messages[res.nextState.messages.length - 1];
    expect(last.quickReplies && last.quickReplies.length).toBeGreaterThan(0);
  });

  it('handles unknown input gracefully and falls back to Student Affairs on second pass', () => {
    const session = createInitialChatSession();
    const pass1 = generateResponse(session, 'qwerty zzz unknown issue');
    expect(pass1.nextState.stage).toBe('clarifying');

    const pass2 = generateResponse(pass1.nextState, 'Still not listed here');
    expect(pass2.nextState.stage).toBe('awaiting_confirmation');
    expect(pass2.nextState.department).toBe('Student Affairs');
    expect(pass2.nextState.category).toBe('Other Concerns');
  });

  it('rejects empty messages cleanly', () => {
    const session = createInitialChatSession();
    const res = generateResponse(session, '   ');
    expect(res.error).toBeDefined();
    expect(res.nextState.messages.length).toBe(session.messages.length);
  });

  it('generates sequential unique Case IDs', () => {
    expect(generateNextCaseId(INITIAL_CASES)).toBe('CC-1043');
    expect(generateNextCaseId([...INITIAL_CASES, { ...INITIAL_CASES[0], id: 'CC-1043' }])).toBe(
      'CC-1044'
    );
  });
});
