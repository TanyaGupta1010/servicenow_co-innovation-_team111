import { ConcernCategory, DepartmentName } from '../types/campus';
import { CATEGORY_DEFAULT_RULE, INTENT_RULES, IntentRule } from './rules';
import {
  ChatbotSessionState,
  ChatMessage,
  ChatSummaryDraft,
  IntentDetectionResult,
  IntentScore,
} from './types';

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isGreetingOnly(normalized: string): boolean {
  const greetings = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'namaste'];
  return greetings.includes(normalized);
}

function isConfirmationText(normalized: string): boolean {
  return ['yes', 'confirm', 'submit', 'ok', 'okay', 'proceed', 'go ahead', 'yes submit', 'confirm & submit'].some(
    (token) => normalized === token || normalized.startsWith(`${token} `)
  );
}

function isSkipDetailsText(normalized: string): boolean {
  return (
    normalized.includes('no extra details') ||
    normalized.includes('skip') ||
    normalized.includes('proceed to summary') ||
    normalized === 'none' ||
    normalized === 'no'
  );
}

export function detectIntent(
  rawMessage: string,
  preselectedCategory?: ConcernCategory
): IntentDetectionResult {
  const normalized = normalizeText(rawMessage);
  const words = new Set(normalized.split(' ').filter(Boolean));

  if (isGreetingOnly(normalized)) {
    const fallbackScore: IntentScore = {
      intent: 'greeting',
      category: preselectedCategory ?? 'Other Concerns',
      department: preselectedCategory
        ? CATEGORY_DEFAULT_RULE[preselectedCategory].department
        : 'Student Affairs',
      score: 10,
      matchedKeywords: [],
      priority: 'Low',
    };
    return {
      topIntent: fallbackScore,
      runnerUp: null,
      confidence: 'high',
      isAmbiguous: false,
    };
  }

  const scores: IntentScore[] = INTENT_RULES.map((rule) => {
    let score = 0;
    const matchedKeywords: string[] = [];

    for (const kw of rule.keywords) {
      if (words.has(kw.term) || normalized.includes(` ${kw.term} `) || normalized === kw.term) {
        score += kw.weight;
        matchedKeywords.push(kw.term);
      } else if (kw.term.length >= 5 && normalized.includes(kw.term)) {
        score += Math.max(1, kw.weight - 1);
        matchedKeywords.push(kw.term);
      }
    }

    for (const ph of rule.phrases) {
      if (normalized.includes(ph.phrase)) {
        score += ph.weight;
        matchedKeywords.push(ph.phrase);
      }
    }

    if (preselectedCategory && rule.category === preselectedCategory && score > 0) {
      score += 3;
    }

    return {
      intent: rule.id,
      category: rule.category,
      department: rule.department,
      score,
      matchedKeywords,
      priority: rule.priority,
    };
  });

  scores.sort((a, b) => b.score - a.score);
  const top = scores[0];
  const second = scores[1] ?? null;

  // Special disambiguation check for vague "account" or "problem" without domain qualifiers
  const vagueAccountOnly =
    words.has('account') &&
    !words.has('scholarship') &&
    !words.has('bank') &&
    !words.has('credited') &&
    !words.has('fee') &&
    !words.has('login') &&
    !words.has('portal') &&
    !words.has('password');

  if (vagueAccountOnly || (top.score > 0 && top.score <= 3 && !preselectedCategory)) {
    return {
      topIntent: {
        intent: 'ambiguous',
        category: preselectedCategory ?? top.category,
        department: preselectedCategory
          ? CATEGORY_DEFAULT_RULE[preselectedCategory].department
          : top.department,
        score: top.score,
        matchedKeywords: top.matchedKeywords,
        priority: 'Medium',
      },
      runnerUp: second,
      confidence: 'low',
      isAmbiguous: true,
    };
  }

  if (top.score === 0) {
    if (preselectedCategory) {
      const def = CATEGORY_DEFAULT_RULE[preselectedCategory];
      return {
        topIntent: {
          intent: 'student_affairs_general',
          category: preselectedCategory,
          department: def.department,
          score: 4,
          matchedKeywords: [],
          priority: def.priority,
        },
        runnerUp: null,
        confidence: 'medium',
        isAmbiguous: false,
      };
    }

    return {
      topIntent: {
        intent: 'unknown',
        category: 'Other Concerns',
        department: 'Student Affairs',
        score: 0,
        matchedKeywords: [],
        priority: 'Low',
      },
      runnerUp: null,
      confidence: 'low',
      isAmbiguous: false,
    };
  }

  // Check if two different categories scored almost identically (genuine ambiguity)
  const isCloseTie =
    second !== null &&
    second.score >= 4 &&
    second.category !== top.category &&
    top.score - second.score <= 1;

  const confidence: 'high' | 'medium' | 'low' =
    top.score >= 9 ? 'high' : top.score >= 5 ? 'medium' : 'low';

  return {
    topIntent: top,
    runnerUp: second,
    confidence,
    isAmbiguous: isCloseTie,
  };
}

export function classifyConcern(
  rawMessage: string,
  preselectedCategory?: ConcernCategory
): {
  category: ConcernCategory;
  department: DepartmentName;
  confidence: 'high' | 'medium' | 'low';
  rule?: IntentRule;
} {
  const result = detectIntent(rawMessage, preselectedCategory);
  const rule = INTENT_RULES.find((r) => r.id === result.topIntent.intent);
  return {
    category: result.topIntent.category,
    department: result.topIntent.department,
    confidence: result.confidence,
    rule,
  };
}

export function calculateDepartment(
  detection: IntentDetectionResult,
  preselectedCategory?: ConcernCategory
): DepartmentName {
  if (detection.topIntent.intent === 'unknown' && preselectedCategory) {
    return CATEGORY_DEFAULT_RULE[preselectedCategory].department;
  }
  return detection.topIntent.department;
}

export function buildConciseSubject(rawMessage: string, rule?: IntentRule): string {
  const cleaned = rawMessage.trim().replace(/\s+/g, ' ');
  if (cleaned.length >= 12 && cleaned.length <= 72) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).replace(/[.!?]+$/, '');
  }
  if (rule) return rule.subjectTemplate;
  return cleaned.length > 72 ? `${cleaned.slice(0, 69)}...` : cleaned;
}

function makeMessage(
  sender: 'student' | 'assistant',
  text: string,
  extra?: Partial<ChatMessage>
): ChatMessage {
  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sender,
    text,
    timestamp: new Date().toISOString(),
    ...extra,
  };
}

export function createInitialChatSession(
  preselectedCategory?: ConcernCategory,
  studentFirstName = 'Riya'
): ChatbotSessionState {
  const welcomeText = preselectedCategory
    ? `Hello ${studentFirstName}. You selected "${preselectedCategory}". ${CATEGORY_DEFAULT_RULE[preselectedCategory].promptHint}`
    : `Hello ${studentFirstName}. Describe your concern in everyday language — you do not need to know which university office handles it. I will classify it, confirm the details with you, and route your case.`;

  const quickReplies = preselectedCategory
    ? undefined
    : [
        'My scholarship has been approved, but the amount has not been credited to my account.',
        'My tuition fee was deducted via UPI, but the portal still shows unpaid.',
        'My exam form shows a prerequisite error for an elective.',
        'The Wi-Fi in my hostel is not authenticating on my laptop.',
      ];

  return {
    stage: 'idle',
    preselectedCategory,
    originalConcern: '',
    additionalDetails: '',
    priority: preselectedCategory
      ? CATEGORY_DEFAULT_RULE[preselectedCategory].priority
      : 'Medium',
    subject: '',
    clarificationPromptCount: 0,
    messages: [
      makeMessage('assistant', welcomeText, {
        quickReplies,
      }),
    ],
  };
}

export function buildSummaryDraft(state: ChatbotSessionState): ChatSummaryDraft {
  return {
    subject: state.subject || 'Student Support Concern',
    originalConcern: state.originalConcern,
    additionalDetails: state.additionalDetails || undefined,
    category: state.category ?? 'Other Concerns',
    department: state.department ?? 'Student Affairs',
    priority: state.priority,
  };
}

export function handleFollowUp(
  state: ChatbotSessionState,
  rawFollowUp: string
): ChatbotSessionState {
  const trimmed = rawFollowUp.trim();
  if (!trimmed) return state;

  const normalized = normalizeText(trimmed);
  const studentMsg = makeMessage('student', trimmed);

  const additionalDetails = isSkipDetailsText(normalized)
    ? state.additionalDetails
    : state.additionalDetails
      ? `${state.additionalDetails} | ${trimmed}`
      : trimmed;

  const nextState: ChatbotSessionState = {
    ...state,
    stage: 'awaiting_confirmation',
    additionalDetails,
  };

  const draft = buildSummaryDraft(nextState);

  const summaryMsg = makeMessage(
    'assistant',
    'Thank you. Here is the summary of your concern before I create your case. Please review the details and confirm to submit.',
    {
      summaryDraft: draft,
      quickReplies: ['Confirm & Submit Case', 'Start Over'],
    }
  );

  return {
    ...nextState,
    messages: [...state.messages, studentMsg, summaryMsg],
  };
}

export function generateResponse(
  state: ChatbotSessionState,
  rawInput: string
): { nextState: ChatbotSessionState; error?: string; shouldCreateCase?: ChatSummaryDraft } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      nextState: state,
      error: 'Please enter a message before sending.',
    };
  }

  const normalized = normalizeText(trimmed);

  if (normalized === 'start over' || normalized === 'reset chat') {
    const fresh = createInitialChatSession(state.preselectedCategory);
    return { nextState: fresh };
  }

  // Stage: awaiting_confirmation
  if (state.stage === 'awaiting_confirmation') {
    if (isConfirmationText(normalized)) {
      const draft = buildSummaryDraft(state);
      return {
        nextState: {
          ...state,
          messages: [...state.messages, makeMessage('student', trimmed)],
        },
        shouldCreateCase: draft,
      };
    }
    // Treat extra text at confirmation as additional details and re-show updated summary
    return {
      nextState: handleFollowUp(state, trimmed),
    };
  }

  // Stage: awaiting_details
  if (state.stage === 'awaiting_details') {
    return {
      nextState: handleFollowUp(state, trimmed),
    };
  }

  // Stage: idle or clarifying
  const combinedInput =
    state.stage === 'clarifying' && state.originalConcern
      ? `${state.originalConcern}. ${trimmed}`
      : trimmed;

  const detection = detectIntent(combinedInput, state.preselectedCategory);
  const studentMsg = makeMessage('student', trimmed);

  if (detection.topIntent.intent === 'greeting') {
    const reply = makeMessage(
      'assistant',
      'Hello! Please tell me what issue you are facing — for example, scholarships, fees, exams, hostel maintenance, Wi-Fi, or ID cards — and I will direct it to the right university team.',
      {
        quickReplies: [
          'My scholarship has been approved, but the amount has not been credited to my account.',
          'Hostel room maintenance issue',
          'Fee receipt not generated',
        ],
      }
    );
    return {
      nextState: {
        ...state,
        messages: [...state.messages, studentMsg, reply],
      },
    };
  }

  if (detection.isAmbiguous && state.clarificationPromptCount < 1) {
    const clarifyText =
      'Could you clarify a bit more so I route your concern accurately? For example, is this about a bank/scholarship/fee account, or your student portal login account?';
    const reply = makeMessage('assistant', clarifyText, {
      quickReplies: [
        'Scholarship amount not credited to bank account',
        'Fee payment deducted from bank account',
        'Student ERP portal login / password issue',
      ],
    });
    return {
      nextState: {
        ...state,
        stage: 'clarifying',
        originalConcern: trimmed,
        clarificationPromptCount: state.clarificationPromptCount + 1,
        messages: [...state.messages, studentMsg, reply],
      },
    };
  }

  if (detection.topIntent.intent === 'unknown') {
    if (state.clarificationPromptCount < 1) {
      const reply = makeMessage(
        'assistant',
        "I want to make sure your concern reaches the right team, and I need a little more context. Could you describe what happened in a sentence (for example, mentioning fees, scholarship, exams, hostel, Wi-Fi, or ID card)? If it's a general matter, I can also route it to Student Affairs.",
        {
          quickReplies: [
            'Route as General / Other Concern to Student Affairs',
            'Scholarship or financial aid issue',
            'Fee payment or refund issue',
          ],
        }
      );
      return {
        nextState: {
          ...state,
          stage: 'clarifying',
          originalConcern: trimmed,
          clarificationPromptCount: state.clarificationPromptCount + 1,
          messages: [...state.messages, studentMsg, reply],
        },
      };
    }

    // Second pass after unknown -> gracefully route to Student Affairs
    const fallbackDepartment: DepartmentName = state.preselectedCategory
      ? CATEGORY_DEFAULT_RULE[state.preselectedCategory].department
      : 'Student Affairs';
    const fallbackCategory: ConcernCategory = state.preselectedCategory ?? 'Other Concerns';
    const original = state.originalConcern || trimmed;
    const subject = buildConciseSubject(original);

    const nextState: ChatbotSessionState = {
      ...state,
      stage: 'awaiting_confirmation',
      originalConcern: original,
      additionalDetails: state.originalConcern ? trimmed : '',
      category: fallbackCategory,
      department: fallbackDepartment,
      priority: 'Low',
      subject,
    };
    const draft = buildSummaryDraft(nextState);
    const reply = makeMessage(
      'assistant',
      `To ensure your concern is handled promptly, I will route this to ${fallbackDepartment} so a coordinator can review it and forward it internally if a specialist office is needed. Please confirm to create your case.`,
      {
        classificationPreview: {
          category: fallbackCategory,
          department: fallbackDepartment,
          confidence: 'low',
          priority: 'Low',
        },
        summaryDraft: draft,
        quickReplies: ['Confirm & Submit Case', 'Start Over'],
      }
    );
    return {
      nextState: {
        ...nextState,
        messages: [...state.messages, studentMsg, reply],
      },
    };
  }

  // Matched a specific domain rule!
  const rule = INTENT_RULES.find((r) => r.id === detection.topIntent.intent);
  const routedDepartment = calculateDepartment(detection, state.preselectedCategory);
  const category = detection.topIntent.category;
  const priority = detection.topIntent.priority;
  const original = state.stage === 'clarifying' && state.originalConcern ? combinedInput : trimmed;
  const subject = buildConciseSubject(original, rule);

  const acknowledgement =
    rule?.acknowledgement ??
    `I understand your concern regarding ${category}. I'll help direct this to ${routedDepartment}.`;
  const followUp =
    rule?.followUpQuestion ??
    'Could you share any relevant dates, course codes, or reference numbers before I prepare your case summary?';

  const assistantMsg = makeMessage(
    'assistant',
    `${acknowledgement}\n\n${followUp}`,
    {
      classificationPreview: {
        category,
        department: routedDepartment,
        confidence: detection.confidence,
        priority,
      },
      quickReplies: rule?.followUpSuggestions ?? ['No extra details, proceed to summary'],
    }
  );

  return {
    nextState: {
      ...state,
      stage: 'awaiting_details',
      originalConcern: original,
      detectedIntent: detection.topIntent.intent,
      category,
      department: routedDepartment,
      priority,
      subject,
      messages: [...state.messages, studentMsg, assistantMsg],
    },
  };
}

export function markSessionSubmitted(
  state: ChatbotSessionState,
  createdCaseId: string,
  department: DepartmentName
): ChatbotSessionState {
  const confirmMsg = makeMessage(
    'assistant',
    `Your case ${createdCaseId} has been created and routed to ${department}. You can track every update, including any internal department transfers, under My Requests without ever needing to re-submit.`,
    {
      createdCaseId,
    }
  );
  return {
    ...state,
    stage: 'submitted',
    messages: [...state.messages, confirmMsg],
  };
}
