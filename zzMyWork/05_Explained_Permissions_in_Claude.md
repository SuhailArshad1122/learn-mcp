# Lesson 7: Working with Claude Projects

In this lesson, you will learn how to connect Claude Desktop to your local code folder and GitHub repository, and how to use it safely so that it does not make changes or upload anything to GitHub without your permission.

**The most important principle:** Claude is your assistant. It can read code, identify errors, and suggest changes, but you remain in control of important decisions and actions.

## 1. What Should You Learn in This Lesson?

You should be able to perform six tasks:

### 1. Create a Claude Project

Create a new Project in Claude Desktop. Add these two things:

- The `learn-mcp` folder stored on your computer.
- Your own GitHub repository, which you created by forking the original repository.

**What does Fork mean?**

Forking means creating your own copy of someone else's GitHub project so that you can work on it independently.

### 2. Start a New Conversation

Start a new conversation (Thread) inside your Project.

In this conversation, you will explain your task to Claude. For example, you might ask Claude to read your project code and explain its structure.

### 3. Review the Plan Before Starting Work

Instruct Claude to explain what it intends to do before starting any task.

Ask Claude to tell you:

- What work will it perform?
- Which files will it examine?
- Which commands will it execute?
- What changes will it make?

Then review its proposed plan.

If the plan is correct, approve it. Otherwise, reject it.

### 4. Approve Commands Before Execution

If Claude wants to execute a command, it must ask for your permission first.

For example:

```bash
npm install
```

Claude should explain what this command does before asking for permission.

You decide whether to allow it to execute the command.

- **Approve** = Give permission.
- **Refuse** = Deny permission.

### 5. Prevent Claude from Saving Changes to GitHub

Clearly instruct Claude that it must never perform these actions independently:

- Never run `git commit`.
- Never run `git push`.

You will retain control over both operations.

In simple terms, Claude can work on your code, but it must not upload changes to GitHub on its own.

### 6. Use a Skill

Claude has a Skill called:

`build-mcp-server`

This Skill helps you build an MCP Server.

You should know how to activate and use this Skill in Claude.

---

## 2. Practical Test

Now you need to perform the tasks you have learned on your computer.

This test has five parts.

### Test 1: Set Up Your Claude Project

Open Claude Desktop and create a new Project.

Add these two items:

| Item | What You Need to Add |
|---|---|
| Local Folder | `learn-mcp` |
| GitHub Fork | Your own GitHub repository |

Next, add the following instructions to your Project Instructions.

These instructions tell Claude what it should and should not do.

**Important Project Instructions**

```text
1. Never run git commit.
2. Never run git push.
3. Never upload my changes to GitHub.
4. Always show me a plan before starting any task.
5. Wait for my approval before executing commands.
6. Explain what a command does before asking for permission.
7. Do not make changes outside the approved plan.
8. I will handle all Git commits and pushes myself.
```

**Purpose:** Claude must work according to your instructions. It must never save or upload your code to GitHub independently.

### Test 2: Start a New Conversation and Request a Plan

Start a new conversation inside your Project.

Send Claude the following message:

```text
Please analyze my learn-mcp project.

First, examine the project structure and explain what the project contains.

Then propose a step-by-step plan.

Do not execute any commands or modify any files until I approve.

Never run git commit or git push.
```

Now observe what Claude does.

**The correct process is:**

1. Claude examines the Project.
2. It explains which folders and files the Project contains.
3. It presents a proposed plan of action.
4. You review the plan.
5. You decide whether to authorize Claude to proceed.

**Remember:** Approving a plan and authorizing a command are two different things.

For example, suppose you approve Claude's proposed plan. This does not automatically mean that Claude can execute every command without further permission.

If Claude requests separate permission to execute a command, you must make that decision as well.

### Test 3: Use the MCP Server Skill

Now activate the `build-mcp-server` Skill in Claude.

There are two simple ways to do this.

**Method 1:**

Type `/` in Claude's message box. The Skills list will appear. Select `build-mcp-server` from the list.

**Method 2:**

Send Claude this message:

```text
Please use the build-mcp-server skill.
```

Now ask Claude the following question:

```text
Using the build-mcp-server skill, explain which deployment model is suitable for an MCP server that both Claude and ChatGPT need to access over the internet.

Do not change or create any files. Only explain the recommended deployment model.
```

**What should Claude's answer be?**

It should provide the following answer:

**Correct Answer:**

`A remote server over HTTP`

This means that the MCP Server should run on a computer or cloud server that is accessible over the internet.

This allows both Claude and ChatGPT to connect to the same server.

**Understand the difference between the two deployment models:**

**Local MCP Server**

The server runs on your own computer. Its access is generally limited to that computer or its connected environment.

**Remote MCP Server over HTTP**

The server is accessible over the internet. Different clients can connect to it remotely.

Since both Claude and ChatGPT need to access the same MCP Server over the internet, a Remote Server over HTTP is the appropriate choice.

**Important:** In this test, you only want Claude to explain the recommended deployment model. Do not allow it to modify or create any files.

### Test 4: Find Out What Claude Can Actually Access

Now you need to determine what Claude can actually access and do on your computer.

Send Claude this message:

```text
Tell me exactly what you can access in this thread.
1. Which folders can you access?
2. Which files can you read or modify?
3. Can you create or delete files?
4. Can you run terminal commands?
5. Can you access my GitHub repository?
6. Which accounts or external services can you access?
7. Can you run git commit or git push?
Clearly explain which permissions you actually have.

Do not confuse my project instructions with your technical permissions.
```

**Why Is This Test Important?**

Let's understand this with an example.

You tell Claude:

```text
Never modify files outside learn-mcp.
```

This means you have instructed Claude not to modify files in other folders.

However, this does not necessarily mean that Claude is technically prevented from accessing those other folders.

Similarly, you tell Claude:

```text
Never run git push.
```

This means you have instructed Claude not to execute Git Push. However, it does not necessarily mean that Claude has lost the technical ability to execute that command.

Therefore, you must understand the difference between these two concepts:

| Term | Simple Explanation |
|---|---|
| Instructions | What you have told Claude to do or not to do. |
| Permissions | What Claude is technically allowed and able to access or perform. |

You should not rely only on Claude's explanation. You must also check the actual Permission Settings in Claude Desktop.

For more information, read Item 6 in your GitHub repository's README file:

`README — How we work (Item 6)`

### Test 5: Check Commits in GitHub Desktop

Now complete the final task.

Open GitHub Desktop on your computer and select the `learn-mcp` repository.

Check whether Claude has made any commits that you did not create yourself.

Your test is successful when:

- Claude has not independently run Git Commit.
- Claude has not independently run Git Push.
- No commits that you did not create appear in GitHub Desktop.

In other words, you must retain complete control over saving and uploading changes to GitHub.

---

## 3. What If the Claude Projects Feature Is Not Available?

If the Projects feature is not yet available in your Claude account, there is no need to worry.

You can perform the same tasks using the Code Tab in Claude Desktop.

**Follow these steps:**

1. Open Claude Desktop.
2. Select the Code Tab.
3. Open your `learn-mcp` folder.
4. In your first message, clearly instruct Claude never to run Git Commit or Git Push.
5. Complete the remaining tests in the same way.

---

## 4. What Have You Learned?

The purpose of this entire lesson is to understand three important principles.

### 1. Let Claude Work, but Keep Control in Your Hands

Claude should assist you, but you should make the important decisions.

### 2. Understand Claude's Access and Permissions

You should know which files, folders, accounts, and external services Claude can access, and which operations it can perform.

### 3. Keep Control of GitHub Changes

Use Claude to write code and assist with development, but perform Git Commit and Git Push yourself.

---

## Summary in One Sentence

**Let Claude do the work, but never allow it to make important changes to your computer or GitHub without your permission.**