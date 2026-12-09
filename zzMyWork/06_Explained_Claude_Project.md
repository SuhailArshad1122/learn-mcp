7. Working with Claude in a Claude Project
This lesson teaches you how to create and use a Claude Project to work safely with your local code and GitHub repository.

The main idea is that Claude should help you work on your project, but you remain in control of what it can do.
1. What should you be able to do?
By the end of this lesson, you should be able to:
1. Create a Claude Project connected to your local learn-mcp folder and your GitHub fork.
2. Start a new conversation (thread) inside that project.
3. Ask Claude to prepare a plan before it starts making changes.
4. Review the plan and approve or reject the commands Claude wants to run.
5. Prevent Claude from committing or pushing changes to GitHub without your permission.
6. Use a Claude skill to get help with a specific development task.
In simple terms: Claude can assist with development, but you control its actions and permissions.
2. The practical test
The lesson asks you to complete a practical exercise called Build Instruction 2.

You pass this test when you can demonstrate all five requirements below.
Requirement 1: Configure your Claude Project
Your Claude Project must have three things:
- Local folder: Your local learn-mcp project folder on your computer.
- GitHub repository: Your own fork of the learn-mcp repository.
- Project instructions: Instructions telling Claude that it must never run git commit or git push.
For example, your project instructions could include:
Important project rules:

1. Never run git commit.
2. Never run git push.
3. Do not publish or upload changes.
4. Before making changes, explain your proposed plan.
5. Ask for my approval before running commands.
6. Do not modify files without my approval.


Why is this important?

You want Claude to help you write and modify code, but you do not want it to publish your work to GitHub without your knowledge.
Requirement 2: Start a new conversation and review the plan
Inside your Claude Project:
1. Start a new conversation (thread).
2. Give Claude a development task.
3. Ask Claude to explain its plan before doing anything.
4. Review the proposed plan.
5. Approve or reject each command Claude asks to execute.
For example, you could say:
Review this project and explain how you would implement the next feature.

First, provide a step-by-step plan.
Do not modify files or execute commands until I approve.


Claude should explain what it intends to do before taking action.

Important: Do not automatically approve every command. Understand what the command does before allowing it to run.
Requirement 3: Use the build-mcp-server skill
A skill gives Claude specialized instructions and knowledge for performing a particular type of task.

In this exercise, you must start the build-mcp-server skill yourself.

You can do this in either of two ways:
- Type / in Claude's prompt box and select build-mcp-server.
- Ask Claude to use the build-mcp-server skill.
Then ask Claude:
Which deployment model is appropriate for an MCP server
that both Claude and ChatGPT need to access over the internet?

Explain the recommended deployment model.
Do not edit or create any files.


Expected answer:

Claude should recommend:

A remote MCP server over HTTP.

Why?

Because both Claude and ChatGPT need to communicate with the same server over the internet. A remote HTTP-based deployment makes the server accessible to clients without requiring it to run only on your local computer.

For this particular test, Claude should explain the recommendation without modifying any files.
Requirement 4: Check Claude's actual permissions
Ask Claude:
Tell me which permissions, folders, and accounts you can access
in this conversation.

Explain what you can actually read, modify, or execute.


Then compare Claude's answer with your actual Claude Project and application settings.

This requirement teaches an important security principle:

Instructions are not the same as permissions.

For example:
- You may instruct Claude not to modify files.
- But that instruction does not necessarily remove its technical ability to modify files.
- You may tell Claude not to access a particular folder.
- But you must check whether the application actually prevents access to that folder.
Therefore, you must verify Claude's real capabilities rather than relying only on its promises.

The lesson refers you to item 6 in the project's README:

How we work – Local First, Human in the Loop

This section explains the project's approach to local development, human approval, and controlled access.
Requirement 5: Verify that Claude did not commit anything
At the end of the exercise, open GitHub Desktop.

Check the repository's commit history.

You should confirm that:
- Claude did not create any commit without your involvement.
- Claude did not push any changes to GitHub.
- Every commit shown was created by you.
This verifies that Claude followed your project rules and that you retained control over publishing changes.

3. What if Claude Projects is not available?
Claude Projects may not be available on every account.

If you cannot use Projects, you can perform the same exercise using the Code tab in Claude Desktop.

Follow these steps:
1. Open Claude Desktop.
2. Select the Code tab.
3. Open your local learn-mcp folder.
4. Start a new conversation.
5. In your first message, tell Claude never to run git commit or git push.
6. Perform the same five practical tests described above.
The purpose is to practise the same safety principles even without the Projects feature.

4. Key concepts to remember
Concept	Meaning
Claude Project	A workspace for working with project files and instructions.
Local folder	The project files stored on your computer.
GitHub fork	Your own copy of another person's GitHub repository.
Thread	A conversation within your project.
Plan	Claude's proposed steps before performing a task.
Permission request	A request for approval to perform an action.
Skill	Specialized instructions that help Claude perform a particular task.
git commit	Saves a snapshot of changes in your local Git repository.
git push	Uploads local commits to a remote repository, such as GitHub.

5. The most important lesson
Remember these three principles:
1. Plan before action: Claude should explain what it intends to do before executing commands or modifying files.
2. Human approval: You should review and approve or refuse permission requests.
3. Control over GitHub: Claude must not commit or push changes without your explicit authorization.
The overall objective is to become comfortable using Claude as a development assistant while maintaining control over your files, commands, permissions, and GitHub repository.

You are ready when you can complete all five practical tests successfully.