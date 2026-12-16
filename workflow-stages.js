// Keep the static reading view and the replay in the same stage order.
const workflowStages = [
  {
    "short": "Plan",
    "title": "Agree on the goal and how to check it",
    "agent": "Owner and coordinator",
    "detail": "Define the outcome, constraints and acceptance checks. Read the project notes and recent handoffs so the plan starts from what is already known.",
    "source": "Project context and decisions",
    "artifact": "Goal, constraints and checks"
  },
  {
    "short": "Set up work",
    "title": "Create the mission, roadmap and tasks",
    "agent": "Coordinator",
    "detail": "Use the mission for the goal, the roadmap for steps and dependencies, and tasks for specific outcomes. Start agent sessions in your coding tools and link them to the work.",
    "source": "Mission, roadmap and task links",
    "artifact": "Tasks with linked sessions"
  },
  {
    "short": "Build and test",
    "title": "Run parallel sessions and record evidence",
    "agent": "Implementation agents",
    "detail": "Give each session a defined scope. Agents read the repository rules, work on their assigned tasks and record what changed, which checks passed and what is blocked.",
    "source": "Tasks, checks and session notes",
    "artifact": "Changes and verification results"
  },
  {
    "short": "Review code",
    "title": "Review the change against the plan",
    "agent": "Code reviewer",
    "detail": "Compare the patch with the goal, repository rules and test results. Record findings and recheck the fix before marking the task complete.",
    "source": "Review findings and checked revision",
    "artifact": "What passed and what needs a fix"
  },
  {
    "short": "Review process",
    "title": "Review how the work was handled",
    "agent": "Process reviewer",
    "detail": "Look for repeated mistakes, missing evidence and slow or fragile steps. Record lesson candidates and improvement proposals with enough context for the owner to decide.",
    "source": "Session friction and review notes",
    "artifact": "Lesson candidates and proposals"
  },
  {
    "short": "Update work",
    "title": "Update the records and run the next pass",
    "agent": "Coordinator and agents",
    "detail": "Update the tasks and roadmap with the reviewed result, remaining checks and blockers. Send open findings back to the relevant session or start another one with the latest evidence.",
    "source": "Task status and roadmap steps",
    "artifact": "Act on review findings and blockers"
  },
  {
    "short": "Owner review",
    "title": "Decide what guidance and changes to keep",
    "agent": "Owner",
    "detail": "Accept lessons you want a matching hook to supply in a later prompt or session. Review improvement proposals as follow-up work. Apply an approved knowledge change only after reviewing its exact diff.",
    "source": "Lessons, proposals and knowledge review",
    "artifact": "Approved guidance or follow-up work"
  },
  {
    "short": "Close or hand off",
    "title": "Save a summary or a handoff",
    "agent": "Coordinator or agent",
    "detail": "At the end, summarize what changed, what was verified and what is still open. If the work will continue in another session, leave a handoff with the next action and the records to read.",
    "source": "Session summary or handoff",
    "artifact": "Verified outcome or next action"
  }
];
