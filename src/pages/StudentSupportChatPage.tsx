import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  createInitialChatSession,
  generateResponse,
  markSessionSubmitted,
} from '../chatbot/engine';
import { ChatbotSessionState, ChatSummaryDraft } from '../chatbot/types';
import { PriorityBadge } from '../components/Badges';
import { DEPARTMENT_DIRECTORY } from '../data/sampleData';
import { AppRoute } from '../hooks/useAppRoute';
import { useCaseStore } from '../services/caseStore';
import { ConcernCategory } from '../types/campus';
import { formatDateTime } from '../utils/formatters';

interface StudentSupportChatPageProps {
  preselectedCategory?: ConcernCategory;
  navigate: (route: AppRoute) => void;
}

export const StudentSupportChatPage: React.FC<StudentSupportChatPageProps> = ({
  preselectedCategory,
  navigate,
}) => {
  const { createCase, setActiveRole, setActiveDepartment, activeStudent } = useCaseStore();
  const firstName = activeStudent.name.split(' ')[0];
  const [session, setSession] = useState<ChatbotSessionState>(() =>
    createInitialChatSession(preselectedCategory, firstName)
  );
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSession(createInitialChatSession(preselectedCategory, firstName));
    setInput('');
    setInputError('');
  }, [preselectedCategory, firstName]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session.messages, isTyping]);

  const confirmAndCreateCase = (
    draft: ChatSummaryDraft,
    baseState: ChatbotSessionState
  ) => {
    const created = createCase({
      subject: draft.subject,
      originalConcern: draft.originalConcern,
      additionalDetails: draft.additionalDetails,
      category: draft.category,
      department: draft.department,
      priority: draft.priority,
    });
    const finalized = markSessionSubmitted(baseState, created.id, created.currentDepartment);
    setSession(finalized);
  };

  const handleSendText = (textToSend: string) => {
    if (isTyping || session.stage === 'submitted') return;

    if (!textToSend.trim()) {
      setInputError('Please describe your concern before sending.');
      return;
    }

    setInputError('');
    setInput('');

    // Immediately evaluate synchronously for deterministic state, show brief typing feedback
    const { nextState, error, shouldCreateCase } = generateResponse(session, textToSend);
    if (error) {
      setInputError(error);
      return;
    }

    if (shouldCreateCase) {
      confirmAndCreateCase(shouldCreateCase, nextState);
      return;
    }

    // Show user message immediately, then reveal assistant reply after brief 280ms indicator
    const userMessageOnly = nextState.messages.slice(0, -1);
    const assistantReply = nextState.messages[nextState.messages.length - 1];

    if (nextState.messages.length > session.messages.length + 1) {
      setSession({
        ...nextState,
        messages: userMessageOnly,
      });
      setIsTyping(true);
      window.setTimeout(() => {
        setSession({
          ...nextState,
          messages: [...userMessageOnly, assistantReply],
        });
        setIsTyping(false);
      }, 280);
    } else {
      setSession(nextState);
    }
  };

  const handleResetChat = () => {
    setSession(createInitialChatSession(preselectedCategory, firstName));
    setInput('');
    setInputError('');
    setIsTyping(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText(input);
    }
  };

  const currentStepIdx =
    session.stage === 'idle' || session.stage === 'clarifying'
      ? 1
      : session.stage === 'awaiting_details'
        ? 2
        : session.stage === 'awaiting_confirmation'
          ? 3
          : 4;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate({ page: 'student-dashboard' })}
            className="p-1.5 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F5F7F8] text-[#334155]"
            aria-label="Back to dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-heading text-xl font-bold text-[#17324D]">
              Student Support Assistant
            </h1>
            <p className="text-xs text-[#64748B]">
              Centralized Support Intake · Rule-based institutional routing simulation
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetChat}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#CBD5E1] bg-white hover:bg-[#F5F7F8] text-xs font-semibold text-[#17324D]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New Conversation
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Chat Panel */}
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-lg flex flex-col h-[640px] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F5F7F8] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#27845A]" />
              <span className="text-xs font-semibold text-[#17324D]">
                CampusConnect Intake Desk
              </span>
              {preselectedCategory && (
                <span className="px-2 py-0.5 rounded bg-[#E8F0F5] text-[#17324D] text-[11px] font-medium">
                  Topic: {preselectedCategory}
                </span>
              )}
            </div>
            <span className="text-[11px] text-[#64748B]">
              Simulated Routing Engine
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#F5F7F8]/40">
            {session.messages.map((msg) => {
              const isStudent = msg.sender === 'student';

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isStudent ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[80%] rounded-lg px-4 py-3 text-sm leading-relaxed ${
                      isStudent
                        ? 'bg-[#17324D] text-white'
                        : 'bg-white border border-[#E2E8F0] text-[#0F172A]'
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.text}</div>

                    {/* Classification preview */}
                    {msg.classificationPreview && (
                      <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        <div className="bg-[#F5F7F8] rounded px-2.5 py-1.5">
                          <div className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold">
                            Category
                          </div>
                          <div className="font-semibold text-[#17324D] mt-0.5">
                            {msg.classificationPreview.category}
                          </div>
                        </div>
                        <div className="bg-[#EDF7F6] rounded px-2.5 py-1.5">
                          <div className="text-[10px] uppercase tracking-wider text-[#1C6360] font-semibold">
                            Likely Department
                          </div>
                          <div className="font-semibold text-[#1C6360] mt-0.5">
                            {msg.classificationPreview.department}
                          </div>
                        </div>
                        <div className="bg-[#F5F7F8] rounded px-2.5 py-1.5 flex items-center justify-between sm:block">
                          <div className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold">
                            Priority
                          </div>
                          <div className="mt-0.5">
                            <PriorityBadge priority={msg.classificationPreview.priority} />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Summary Confirmation Card */}
                    {msg.summaryDraft && session.stage === 'awaiting_confirmation' && (
                      <div className="mt-3 border border-[#CBD5E1] rounded-md bg-[#F5F7F8] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#17324D]">
                            Case Summary Preview
                          </span>
                          <PriorityBadge priority={msg.summaryDraft.priority} />
                        </div>
                        <div className="text-xs space-y-1.5 text-[#334155]">
                          <div>
                            <span className="font-semibold text-[#0F172A]">Subject: </span>
                            {msg.summaryDraft.subject}
                          </div>
                          <div>
                            <span className="font-semibold text-[#0F172A]">Category: </span>
                            {msg.summaryDraft.category}
                          </div>
                          <div>
                            <span className="font-semibold text-[#0F172A]">Routed To: </span>
                            <span className="font-semibold text-[#247C78]">
                              {msg.summaryDraft.department}
                            </span>
                          </div>
                          <div>
                            <span className="font-semibold text-[#0F172A]">Original Concern: </span>
                            &ldquo;{msg.summaryDraft.originalConcern}&rdquo;
                          </div>
                          {msg.summaryDraft.additionalDetails && (
                            <div>
                              <span className="font-semibold text-[#0F172A]">
                                Additional Details:{' '}
                              </span>
                              {msg.summaryDraft.additionalDetails}
                            </div>
                          )}
                        </div>
                        <div className="pt-2 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => confirmAndCreateCase(msg.summaryDraft!, session)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#247C78] hover:bg-[#1C6360] text-white text-xs font-semibold transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Confirm &amp; Submit Case
                          </button>
                          <button
                            type="button"
                            onClick={handleResetChat}
                            className="px-3 py-2 rounded-md bg-white border border-[#CBD5E1] hover:bg-[#E8F0F5] text-[#334155] text-xs font-medium"
                          >
                            Start Over
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Created Case Confirmation Screen */}
                    {msg.createdCaseId && (
                      <div className="mt-3 border border-[#A7DEC1] rounded-md bg-[#ECF7F1] p-4 space-y-3">
                        <div className="flex items-center gap-2 text-[#27845A]">
                          <CheckCircle2 className="w-5 h-5" />
                          <span className="font-heading font-bold text-sm">
                            Case Created Successfully
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-white rounded border border-[#A7DEC1] px-2.5 py-2">
                            <div className="text-[10px] uppercase text-[#64748B] font-semibold">
                              Unique Case ID
                            </div>
                            <div className="font-mono-num text-sm font-bold text-[#17324D] mt-0.5">
                              {msg.createdCaseId}
                            </div>
                          </div>
                          <div className="bg-white rounded border border-[#A7DEC1] px-2.5 py-2">
                            <div className="text-[10px] uppercase text-[#64748B] font-semibold">
                              Assigned Desk
                            </div>
                            <div className="font-semibold text-[#17324D] mt-0.5">
                              {session.department}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              navigate({
                                page: 'student-case-detail',
                                caseId: msg.createdCaseId!,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#17324D] hover:bg-[#102438] text-white text-xs font-semibold"
                          >
                            Track Case Journey
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (session.department) setActiveDepartment(session.department);
                              setActiveRole('department');
                              navigate({
                                page: 'department-case-detail',
                                caseId: msg.createdCaseId!,
                              });
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#CBD5E1] hover:bg-[#F5F7F8] text-[#17324D] text-xs font-semibold"
                          >
                            <Building2 className="w-3.5 h-3.5 text-[#247C78]" />
                            Inspect in Department View
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <span className="text-[10px] font-mono-num text-[#64748B] mt-1 px-1">
                    {formatDateTime(msg.timestamp)}
                  </span>

                  {/* Quick reply suggestions (only on the latest assistant message) */}
                  {!isStudent &&
                    msg.quickReplies &&
                    msg.quickReplies.length > 0 &&
                    msg.id === session.messages[session.messages.length - 1]?.id &&
                    session.stage !== 'submitted' && (
                      <div className="mt-2 flex flex-wrap gap-1.5 max-w-[90%]">
                        {msg.quickReplies.map((qr) => (
                          <button
                            key={qr}
                            type="button"
                            onClick={() => handleSendText(qr)}
                            className="text-xs px-3 py-1.5 rounded-md bg-white hover:bg-[#E8F0F5] border border-[#CBD5E1] text-[#17324D] font-medium text-left transition-colors"
                          >
                            {qr}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-start">
                <div className="bg-white border border-[#E2E8F0] rounded-lg px-4 py-2.5 text-xs text-[#64748B] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#247C78] animate-pulse" />
                  <span>Classifying concern and checking university routing rules...</span>
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar */}
          <div className="p-3.5 bg-white border-t border-[#E2E8F0]">
            {inputError && (
              <div className="text-xs text-[#C65353] mb-1.5 font-medium">{inputError}</div>
            )}
            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                value={input}
                disabled={session.stage === 'submitted'}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (inputError) setInputError('');
                }}
                onKeyDown={handleKeyDown}
                placeholder={
                  session.stage === 'submitted'
                    ? 'Case submitted. Click "New Conversation" to raise another concern.'
                    : session.stage === 'awaiting_details'
                      ? 'Add any helpful details (dates, reference numbers, room/course code) or press Enter...'
                      : 'Describe your concern in plain language (Press Enter to send)...'
                }
                className="flex-1 resize-none px-3 py-2 rounded-md border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#247C78]/30 focus:border-[#247C78] disabled:bg-[#F5F7F8] disabled:text-[#64748B]"
              />
              <button
                type="button"
                disabled={session.stage === 'submitted' || isTyping}
                onClick={() => handleSendText(input)}
                aria-label="Send message"
                className="h-10 px-4 rounded-md bg-[#247C78] hover:bg-[#1C6360] disabled:bg-[#CBD5E1] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Live Routing Context */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5">
              <Compass className="w-4 h-4 text-[#247C78]" />
              <h2 className="font-heading text-sm font-bold text-[#17324D]">
                Live Intake &amp; Routing State
              </h2>
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-center">
              {['Describe', 'Details', 'Confirm', 'Submitted'].map((label, idx) => {
                const active = idx + 1 === currentStepIdx;
                const done = idx + 1 < currentStepIdx;
                return (
                  <div key={label} className="space-y-1">
                    <div
                      className={`h-1.5 rounded-full ${
                        done
                          ? 'bg-[#247C78]'
                          : active
                            ? 'bg-[#17324D]'
                            : 'bg-[#E2E8F0]'
                      }`}
                    />
                    <div
                      className={`text-[10px] font-semibold ${
                        active || done ? 'text-[#17324D]' : 'text-[#64748B]'
                      }`}
                    >
                      {label}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2 py-1.5 border-b border-[#E2E8F0]">
                <span className="text-[#64748B]">Detected Category</span>
                <span className="font-semibold text-[#0F172A] text-right">
                  {session.category ?? 'Pending description'}
                </span>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-[#E2E8F0]">
                <span className="text-[#64748B]">Target Department</span>
                <span className="font-semibold text-[#247C78] text-right">
                  {session.department ?? 'Auto-calculated'}
                </span>
              </div>
              {session.department && (
                <div className="flex justify-between gap-2 py-1.5 border-b border-[#E2E8F0]">
                  <span className="text-[#64748B]">Expected Desk SLA</span>
                  <span className="font-mono-num font-semibold text-[#17324D]">
                    {DEPARTMENT_DIRECTORY[session.department].slaHours} hours
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-2 py-1.5">
                <span className="text-[#64748B]">Priority Level</span>
                <PriorityBadge priority={session.priority} />
              </div>
            </div>
          </div>

          <div className="bg-[#E8F0F5]/60 border border-[#CBD5E1] rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 text-[#17324D]">
              <ShieldCheck className="w-4 h-4 text-[#247C78]" />
              <h3 className="font-heading text-xs font-bold uppercase tracking-wider">
                Unified Resolution Promise
              </h3>
            </div>
            <p className="text-xs text-[#334155] leading-relaxed">
              Even if your issue involves multiple offices, submit it once here. If another
              department needs to act, staff will transfer your exact same Case ID internally.
            </p>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#17324D]">
              <Sparkles className="w-3.5 h-3.5 text-[#247C78]" />
              <span>Test Different Phrasings</span>
            </div>
            <p className="text-[11px] text-[#64748B]">
              Click any prompt to test the deterministic keyword &amp; context router:
            </p>
            <div className="space-y-1.5">
              {[
                'My scholarship has been approved, but the amount has not been credited to my bank account.',
                'I was charged twice for hostel mess fee and need a refund.',
                'Water leakage in hostel room 208 bathroom.',
                'There is an issue with my account.',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  disabled={session.stage === 'submitted'}
                  onClick={() => handleSendText(sample)}
                  className="w-full text-left text-[11px] px-2.5 py-2 rounded border border-[#E2E8F0] bg-[#F5F7F8] hover:bg-[#E8F0F5] text-[#334155] disabled:opacity-50 transition-colors"
                >
                  &ldquo;{sample}&rdquo;
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
