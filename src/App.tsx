import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Calendar,
  CheckSquare,
  RefreshCw,
  Trash2,
  MessageSquare,
  ChevronRight,
  User,
  Bot,
  HelpCircle,
  CloudLightning,
  Play,
  RotateCcw,
  CheckCircle2,
  ListPlus
} from 'lucide-react';

import {
  SCENARIOS,
  INITIAL_MESSAGES,
  Message,
  Task,
  Scenario
} from './lib/mockConversation';

import StatusBar from './components/StatusBar';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';

export default function App() {
  const [messages, setMessages] = useState<Message[]>(() => {
    // Return welcoming messages
    return [...INITIAL_MESSAGES];
  });
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('create_event');
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSynced, setLastSynced] = useState<Date>(new Date());
  const [isAssistantReplying, setIsAssistantReplying] = useState<boolean>(false);
  const [simulatedLogs, setSimulatedLogs] = useState<string[]>(['System boot completed.', 'Mock server loaded successfully.']);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeScenario = SCENARIOS[selectedScenarioId];

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAssistantReplying]);

  const addLog = (log: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setSimulatedLogs((prev) => [`[${timestamp}] ${log}`, ...prev.slice(0, 14)]);
  };

  // Triggers manual mock sync
  const handleSync = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    addLog('Initiating calendar & tasks background sync...');
    
    setTimeout(() => {
      setIsSyncing(false);
      setLastSynced(new Date());
      addLog('Synchronization completed. Google Calendar synced (12 events), Tasks synced (4 items).');
    }, 1500);
  };

  // Handles toggle of Google Auth connection state
  const handleToggleConnection = () => {
    setIsConnected((prev) => {
      const nextState = !prev;
      addLog(nextState ? 'Authorized Google Account successfully.' : 'Revoked Google OAuth security credentials.');
      return nextState;
    });
  };

  // Handles scenario selection on the left sidebar
  const handleSelectScenario = (scenarioId: string) => {
    setSelectedScenarioId(scenarioId);
    setMessages([...INITIAL_MESSAGES]);
    setIsAssistantReplying(false);
    addLog(`Switched active scenario to: ${SCENARIOS[scenarioId].name}`);
  };

  // Resets conversation
  const handleResetChat = () => {
    setMessages([...INITIAL_MESSAGES]);
    setIsAssistantReplying(false);
    addLog('Conversation state cleared.');
  };

  // Toggles task completion state in the inline task viewer
  const handleToggleTask = (taskId: string) => {
    setMessages((prevMessages) =>
      prevMessages.map((msg) => {
        if (msg.tasks) {
          const updatedTasks = msg.tasks.map((task) => {
            if (task.id === taskId) {
              const nextStatus = !task.completed;
              addLog(`Task "${task.title}" toggled to ${nextStatus ? 'COMPLETED' : 'PENDING'}`);
              return { ...task, completed: nextStatus };
            }
            return task;
          });
          return { ...msg, tasks: updatedTasks };
        }
        return msg;
      })
    );
  };

  // Main input sender logic
  const handleSendMessage = (text: string) => {
    if (isAssistantReplying) return;

    // 1. Add user message
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date()
    };
    
    setMessages((prev) => [...prev, userMsg]);
    addLog(`User submitted: "${text.substring(0, 35)}${text.length > 35 ? '...' : ''}"`);
    setIsAssistantReplying(true);

    // 2. Resolve script steps
    // We check if this text matches any of the triggerTexts inside the current active scenario
    const matchedSteps = activeScenario.steps.filter(
      (step) => step.triggerText.toLowerCase().trim() === text.toLowerCase().trim()
    );

    if (matchedSteps.length > 0) {
      // Execute steps in sequence
      executeScenarioSteps(matchedSteps);
    } else {
      // Fallback response for custom text inputs
      simulateSmartFallback(text);
    }
  };

  // Sequence processor for realistic mock responses
  const executeScenarioSteps = async (steps: any[]) => {
    // If we have multiple steps, like step 1 (thinking status) and step 2 (completed status), we execute them consecutively!
    let delayAccumulator = 0;

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      delayAccumulator += step.delay || 1000;

      await new Promise<void>((resolve) => {
        setTimeout(() => {
          if (i === 0) {
            // First step: create the message
            const assistantMsg: Message = {
              id: `assistant-${Date.now()}-${i}`,
              sender: 'assistant',
              text: step.responseText,
              status: step.responseStatus || 'normal',
              toolActionText: step.toolActionText,
              confirmAction: step.confirmAction,
              tasks: step.tasks,
              timestamp: new Date()
            };
            setMessages((prev) => [...prev, assistantMsg]);
            addLog(`Step ${i + 1}/${steps.length} loaded: status=${step.responseStatus || 'normal'}`);
          } else {
            // Consecutive step: update the existing assistant message to simulate state progression!
            setMessages((prev) => {
              const updated = [...prev];
              // Find the last assistant message
              const lastIdx = updated.map(m => m.sender).lastIndexOf('assistant');
              if (lastIdx !== -1) {
                updated[lastIdx] = {
                  ...updated[lastIdx],
                  text: step.responseText,
                  status: step.responseStatus || 'normal',
                  toolActionText: step.toolActionText,
                  confirmAction: step.confirmAction,
                  tasks: step.tasks,
                  timestamp: new Date()
                };
              }
              return updated;
            });
            addLog(`State progression: updated to status=${step.responseStatus || 'normal'}`);
          }
          resolve();
        }, step.delay || 1000);
      });
    }

    setIsAssistantReplying(false);
  };

  // Simulates custom input smart fallback responses
  const simulateSmartFallback = (userText: string) => {
    setTimeout(() => {
      // Create thinking step
      const thinkingMsg: Message = {
        id: `thinking-${Date.now()}`,
        sender: 'assistant',
        text: 'Analyzing request and inspecting integrations...',
        status: 'thinking',
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, thinkingMsg]);

      setTimeout(() => {
        // Update with mock answers
        let replyText = `I processed your request: "${userText}".\n\nWhile I am in "Mock Integration Mode", you can trigger specialized multi-step visual workflows using the sidebar scenarios. Just select any scenario tab on the left and choose one of the suggested starters!`;
        
        // Custom smart keywords
        const lower = userText.toLowerCase();
        let tasks: Task[] | undefined = undefined;
        let status: 'normal' | 'error' | 'confirm' | 'tool-action' = 'normal';
        let toolActionText: string | undefined = undefined;

        if (lower.includes('task') || lower.includes('todo') || lower.includes('checklist')) {
          replyText = `Understood. I have queried Google Tasks for "${userText}". Here is your relevant active tasks checklist:`;
          tasks = [
            { id: 'custom-t1', title: `Review: ${userText}`, due: 'Tomorrow, 5:00 PM', completed: false, category: 'urgent' },
            { id: 'custom-t2', title: 'Schedule follow up calendar check', due: 'Friday, 10:00 AM', completed: false, category: 'work' }
          ];
          status = 'normal';
        } else if (lower.includes('delete') || lower.includes('remove') || lower.includes('cancel')) {
          replyText = `Are you sure you want to perform this action? Click one of the options below to proceed.`;
          status = 'confirm';
        } else if (lower.includes('schedule') || lower.includes('book') || lower.includes('calendar')) {
          status = 'tool-action';
          toolActionText = `📅 Dispatching Calendar invitations for: ${userText}...`;
          replyText = `I have completed scheduling the event corresponding to your query: "${userText}". Dynamic invite emails have been drafted.`;
        } else if (lower.includes('error') || lower.includes('fail') || lower.includes('sync')) {
          status = 'error';
          replyText = 'Connection failed: Workspace sync pipeline is currently offline due to a connection timeout. Please verify configuration status.';
        }

        setMessages((prev) => {
          const updated = [...prev];
          const lastIdx = updated.map(m => m.sender).lastIndexOf('assistant');
          if (lastIdx !== -1) {
            updated[lastIdx] = {
              id: `assistant-fallback-${Date.now()}`,
              sender: 'assistant',
              text: replyText,
              status,
              toolActionText,
              tasks,
              timestamp: new Date()
            };
          }
          return updated;
        });

        setIsAssistantReplying(false);
        addLog('Custom smart fallback generated.');
      }, 1200);
    }, 400);
  };

  // Handles Yes/No button selections inside confirmation cards
  const handleConfirmAction = (confirmAction: string, choice: boolean) => {
    // 1. Post a user message mimicking their button click
    const choiceText = choice ? 'Yes, proceed with the action' : 'No, cancel it';
    const userMsg: Message = {
      id: `confirm-reply-${Date.now()}`,
      sender: 'user',
      text: choiceText,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsAssistantReplying(true);
    addLog(`User selected confirmation: ${choice ? 'APPROVED' : 'DECLINED'}`);

    // 2. Assistant replies with transition delay
    setTimeout(() => {
      // First show thinking status
      const thinkingMsg: Message = {
        id: `confirm-think-${Date.now()}`,
        sender: 'assistant',
        text: 'Executing confirmation sequence...',
        status: 'thinking',
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, thinkingMsg]);

      setTimeout(() => {
        let outcomeText = '';
        let toolActionText: string | undefined = undefined;
        let status: 'normal' | 'error' | 'tool-action' = 'normal';

        if (confirmAction === 'delete_standup') {
          if (choice) {
            status = 'tool-action';
            toolActionText = '📅 Deleting event: "Friday Standup Meeting"...';
            outcomeText = 'Done! I have successfully deleted "Friday Standup Meeting" from your Google Calendar. Meeting cancellation notifications have been dispatched to the 5 participants.';
          } else {
            outcomeText = 'Action cancelled. "Friday Standup Meeting" remains scheduled on your calendar, and no notifications were sent.';
          }
        } else {
          // General confirm handler
          if (choice) {
            status = 'tool-action';
            toolActionText = '⚡ Executing requested task updates...';
            outcomeText = 'The requested database changes have been approved and executed successfully.';
          } else {
            outcomeText = 'Action cancelled. No database or calendar updates were performed.';
          }
        }

        setMessages((prev) => {
          const updated = [...prev];
          const lastIdx = updated.map(m => m.sender).lastIndexOf('assistant');
          if (lastIdx !== -1) {
            updated[lastIdx] = {
              id: `confirm-outcome-${Date.now()}`,
              sender: 'assistant',
              text: outcomeText,
              status,
              toolActionText,
              timestamp: new Date()
            };
          }
          return updated;
        });

        setIsAssistantReplying(false);
        addLog(`Confirmation response rendered: choice=${choice}`);
      }, 1100);
    }, 500);
  };

  return (
    <div className="flex h-screen bg-slate-50 text-gray-800 overflow-hidden font-sans">
      
      {/* LEFT SIDEBAR: Scenario Explorer & Action Logs */}
      <aside className="hidden lg:flex flex-col w-80 bg-white border-r border-gray-200">
        
        {/* App Title Header */}
        <div className="p-6 border-b border-gray-150">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-gray-900 tracking-tight">
                Workspace AI
              </h1>
              <span className="text-[10px] font-mono font-medium tracking-wide text-gray-400 uppercase">
                Interactive Mock Console
              </span>
            </div>
          </div>
        </div>

        {/* Scenarios Panel */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          <div>
            <h2 className="px-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Select Demo Scenario
            </h2>
            <div className="space-y-1">
              {Object.values(SCENARIOS).map((scenario) => {
                const isSelected = selectedScenarioId === scenario.id;
                return (
                  <button
                    key={scenario.id}
                    onClick={() => handleSelectScenario(scenario.id)}
                    className={`w-full text-left p-3.5 rounded-xl transition-all duration-150 group border ${
                      isSelected
                        ? 'bg-indigo-50/75 border-indigo-200 shadow-3xs'
                        : 'bg-white border-transparent hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-semibold ${
                          isSelected ? 'text-indigo-900 font-bold' : 'text-gray-700'
                        }`}
                      >
                        {scenario.name}
                      </span>
                      <ChevronRight
                        className={`w-3.5 h-3.5 transition-transform ${
                          isSelected ? 'text-indigo-500 translate-x-0.5' : 'text-gray-300 group-hover:text-gray-400'
                        }`}
                      />
                    </div>
                    <p className="text-[11px] text-gray-400 mt-1 leading-normal font-sans">
                      {scenario.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Control Helpers */}
          <div className="pt-2 border-t border-gray-100">
            <h2 className="px-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Simulator Controls
            </h2>
            <div className="space-y-2 px-1">
              <button
                onClick={handleResetChat}
                className="w-full inline-flex items-center justify-center space-x-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Chat View</span>
              </button>
            </div>
          </div>

          {/* Real-time System Event Log */}
          <div className="pt-2 border-t border-gray-100">
            <h2 className="px-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Simulator Logs
            </h2>
            <div className="bg-slate-900 rounded-xl p-3.5 font-mono text-[10px] text-emerald-400 space-y-1.5 h-44 overflow-y-auto custom-scrollbar shadow-inner">
              {simulatedLogs.map((log, idx) => (
                <div key={idx} className="leading-relaxed opacity-90 truncate">
                  <span className="text-gray-500">&gt;</span> {log}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Meta */}
        <div className="p-4 bg-slate-50 border-t border-gray-150 flex items-center space-x-3 text-xs text-gray-400">
          <HelpCircle className="w-4.5 h-4.5 text-gray-400 flex-shrink-0" />
          <p className="font-sans leading-normal">
            Use this interactive panel to quickly test complex multi-turn integration states.
          </p>
        </div>
      </aside>

      {/* RIGHT WORKSPACE: Header, Status, Scroll Dialog, and Inputs */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 relative">
        
        {/* Header App Bar (For Mobile Responsive Layout mostly) */}
        <div className="bg-white border-b border-gray-150 px-6 py-4 flex items-center justify-between lg:hidden shadow-xs">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <span className="font-display font-bold text-base text-gray-900">
              Workspace AI
            </span>
          </div>
          
          <button
            onClick={handleResetChat}
            title="Reset Chat View"
            className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* StatusBar Component */}
        <StatusBar
          isConnected={isConnected}
          onToggleConnection={handleToggleConnection}
          lastSynced={lastSynced}
          onSync={handleSync}
          isSyncing={isSyncing}
        />

        {/* Message Panel Workspace */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 custom-scrollbar bg-slate-50/50">
          <div className="max-w-4xl mx-auto space-y-2">
            
            {/* Show interactive scenario banner inside the Chat list */}
            <div className="bg-indigo-50/50 border border-indigo-100/50 rounded-2xl p-4 mb-4 flex items-start space-x-3.5">
              <div className="bg-white p-2 rounded-xl text-indigo-600 shadow-2xs border border-indigo-100 flex-shrink-0">
                <Play className="w-4.5 h-4.5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <span className="font-sans font-semibold text-xs text-indigo-900 uppercase tracking-wider">
                    Testing Active Workflow
                  </span>
                  <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    MOCK RUNTIME
                  </span>
                </div>
                <h3 className="font-display font-bold text-sm text-gray-800 mt-1">
                  {activeScenario.name}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed font-sans">
                  {activeScenario.description}
                </p>
              </div>
            </div>

            {/* Render conversation timeline */}
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  onConfirm={handleConfirmAction}
                  onToggleTask={handleToggleTask}
                />
              ))}
            </AnimatePresence>

            {/* Simulated typing dot-loader when assistant is replying but hasn't pushed message yet */}
            {isAssistantReplying && !messages[messages.length - 1]?.status && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center space-x-2 py-2 text-gray-400 pl-12"
              >
                <div className="flex space-x-1">
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-xs text-gray-400 font-sans italic">Workspace AI is thinking...</span>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Starter Prompts Pane (only shown when conversation is fresh) */}
        {messages.length === 1 && (
          <div className="px-6 pb-2">
            <div className="max-w-4xl mx-auto">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2.5">
                Quick Starters for this Scenario
              </span>
              <div className="flex flex-wrap gap-2.5">
                {activeScenario.starters.map((starter, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(starter)}
                    disabled={isAssistantReplying}
                    className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-50 hover:border-indigo-200 border border-gray-200 text-xs font-medium text-gray-700 hover:text-indigo-800 shadow-2xs hover:shadow-xs transition-all duration-150 text-left"
                  >
                    <ListPlus className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                    <span>{starter}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Interactive ChatInput */}
        <ChatInput
          onSendMessage={handleSendMessage}
          isDisabled={isAssistantReplying}
          activeScenarioName={activeScenario.name}
        />

      </main>

    </div>
  );
}
