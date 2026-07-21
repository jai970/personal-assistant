export interface Task {
  id: string;
  title: string;
  due: string;
  completed: boolean;
  category: 'work' | 'personal' | 'urgent';
}

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  status?: 'normal' | 'thinking' | 'tool-action' | 'error' | 'confirm';
  toolActionText?: string;
  confirmAction?: string;
  tasks?: Task[];
  timestamp: Date;
}

export interface ScenarioStep {
  triggerText: string; // The user input that triggers this step
  responseText: string; // The assistant response
  responseStatus?: 'normal' | 'thinking' | 'tool-action' | 'error' | 'confirm';
  toolActionText?: string;
  confirmAction?: string;
  tasks?: Task[];
  delay?: number;
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  steps: ScenarioStep[];
  starters: string[]; // quick-reply suggestions for the user
}

export const SCENARIOS: Record<string, Scenario> = {
  create_event: {
    id: 'create_event',
    name: '📅 Create Calendar Event',
    description: 'A smooth event scheduling flow with a real-time tool action badge.',
    starters: ['Schedule a project review for tomorrow at 2 PM', 'Book a quick coffee chat with Sarah at 10 AM'],
    steps: [
      {
        triggerText: 'Schedule a project review for tomorrow at 2 PM',
        responseText: 'I am checking your availability for tomorrow afternoon...',
        responseStatus: 'thinking',
        delay: 800
      },
      {
        triggerText: 'Schedule a project review for tomorrow at 2 PM',
        responseText: 'Awesome! Your project review has been successfully scheduled.',
        responseStatus: 'tool-action',
        toolActionText: '📅 Creating event: Project Review @ 2:00 PM tomorrow...',
        delay: 1500
      }
    ]
  },
  clarification: {
    id: 'clarification',
    name: '💬 Clarifying Question',
    description: 'An interactive flow where the AI asks for details, receives user input, and confirms.',
    starters: ['Schedule team lunch this Friday', 'Remind me to update my report'],
    steps: [
      {
        triggerText: 'Schedule team lunch this Friday',
        responseText: 'I can certainly help you schedule the team lunch this Friday! What time would you like me to book it for? (e.g., 12:00 PM or 1:30 PM)',
        responseStatus: 'normal',
        delay: 1000
      },
      {
        triggerText: 'Let\'s do 12:30 PM, and send invites to the whole product team.',
        responseText: 'Searching team member schedules...',
        responseStatus: 'thinking',
        delay: 800
      },
      {
        triggerText: 'Let\'s do 12:30 PM, and send invites to the whole product team.',
        responseText: 'Perfect! I have scheduled the "Team Lunch" for Friday at 12:30 PM and dispatched calendar invitations to the product team.',
        responseStatus: 'tool-action',
        toolActionText: '✉️ Dispatching 8 invites & creating Calendar block...',
        delay: 1600
      }
    ]
  },
  delete_confirm: {
    id: 'delete_confirm',
    name: '⚠️ Delete Confirmation',
    description: 'A flow prompting the user with destructive confirmation action buttons (Yes/No).',
    starters: ['Delete the standup meeting on Friday', 'Clear my entire afternoon calendar'],
    steps: [
      {
        triggerText: 'Delete the standup meeting on Friday',
        responseText: 'Are you absolutely sure you want to delete "Friday Standup Meeting"? This action is permanent and will notify all 5 external participants.',
        responseStatus: 'confirm',
        confirmAction: 'delete_standup',
        delay: 900
      }
    ]
  },
  error_state: {
    id: 'error_state',
    name: '❌ Integration Error',
    description: 'A mock error demonstration showing an elegant, non-intrusive warning card.',
    starters: ['Sync calendar updates immediately', 'Fetch calendar details'],
    steps: [
      {
        triggerText: 'Sync calendar updates immediately',
        responseText: 'Authenticating with Google Workspace API services...',
        responseStatus: 'thinking',
        delay: 600
      },
      {
        triggerText: 'Sync calendar updates immediately',
        responseText: 'Connection failed: The secure gateway timed out while authenticating with Google Workspace. Please check your account synchronization settings in the status bar or try again shortly.',
        responseStatus: 'error',
        delay: 1400
      }
    ]
  },
  show_tasks: {
    id: 'show_tasks',
    name: '📝 Show My Weekly Tasks',
    description: 'An assistant reply showing a highly polished, structured task layout.',
    starters: ['What are my tasks for this week?', 'Show my pending checklists'],
    steps: [
      {
        triggerText: 'What are my tasks for this week?',
        responseText: 'Retrieving your tasks from Google Tasks API...',
        responseStatus: 'thinking',
        delay: 700
      },
      {
        triggerText: 'What are my tasks for this week?',
        responseText: 'Here is your active checklist synchronized from Google Tasks for this week. You have 3 pending and 1 completed task:',
        responseStatus: 'normal',
        tasks: [
          { id: 't1', title: 'Prepare slide deck for Q3 product kickoff', due: 'Today, 5:00 PM', completed: false, category: 'urgent' },
          { id: 't2', title: 'Review PR #412: Authentication integration', due: 'Tomorrow, 12:00 PM', completed: false, category: 'work' },
          { id: 't3', title: 'Order catering for Friday Team Lunch', due: 'Thursday, 3:00 PM', completed: false, category: 'work' },
          { id: 't4', title: 'Draft monthly developer newsletter', due: 'Done yesterday', completed: true, category: 'personal' }
        ],
        delay: 1200
      }
    ]
  }
};

export const INITIAL_MESSAGES: Message[] = [
  {
    id: 'welcome',
    sender: 'assistant',
    text: 'Hello there! 👋 I am your Google Workspace Personal Assistant. I can help you orchestrate Google Calendar events, manage active Tasks, and optimize your schedule.\n\nSelect one of the interactive scenario tabs on the left to see how I handle different flows, or select one of the suggested starters below!',
    timestamp: new Date()
  }
];
