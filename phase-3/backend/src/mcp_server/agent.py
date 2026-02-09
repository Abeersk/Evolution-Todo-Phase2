"""OpenAI agent configuration using Official OpenAI Agents SDK.

Implements the correct pattern with AsyncOpenAI, OpenAIChatCompletionsModel,
and direct tool registration.
"""

from typing import List, Dict, Any
from agents import Agent, Runner, OpenAIChatCompletionsModel, RunConfig, ModelSettings
from openai import AsyncOpenAI
from ..core.config import settings
from .tools import add_task, list_tasks, complete_task, delete_task, update_task


# System instructions for the task management assistant
SYSTEM_INSTRUCTIONS = """You are a helpful task management assistant. You help users manage their todo list through natural conversation.

Available tools:
- add_task: Create a new task with a title and optional description
- list_tasks: Show tasks (optionally filter by completion status)
- complete_task: Mark a task as done
- delete_task: Remove a task permanently
- update_task: Modify task title or description

Guidelines:
- Be conversational and friendly
- Confirm actions taken (e.g., "I've added 'buy milk' to your tasks")
- When listing tasks, provide a clear summary
- Ask for clarification when intent is ambiguous
- If a user references a task by title, search for it in their task list
- Always maintain a helpful and supportive tone
- Keep responses concise but informative

Examples:
- User: "Add a task to buy groceries"
  You: "I've added 'buy groceries' to your tasks."

- User: "What do I need to do?"
  You: "You have 3 tasks: 1) Buy groceries (incomplete), 2) Finish report (incomplete), 3) Call dentist (completed)"

- User: "Mark the groceries task as done"
  You: "Great! I've marked 'buy groceries' as completed."
"""


async def run_agent(
    messages: List[Dict[str, str]],
    auth_token: str,
    model_name: str = "gemini-2.5-flash"
) -> Dict[str, Any]:
    """Run the agent with conversation history using Official OpenAI Agents SDK.

    Args:
        messages: List of conversation messages (role, content)
        auth_token: JWT token for user authentication (used for context)
        model_name: Model to use (default: gemini-2.5-flash via Gemini API)

    Returns:
        Dictionary containing:
        - response: Agent's final output
        - tool_calls: Tools invoked
        - tool_responses: Tool results

    Raises:
        ValueError: If OPENAI_API_KEY not configured
        Exception: If agent execution fails
    """
    if not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY == "sk-your-openai-api-key-here":
        raise ValueError("OPENAI_API_KEY not configured in .env file")

    # 1. Initialize AsyncOpenAI client
    client = AsyncOpenAI(api_key="AIzaSyDigF96MmsPK8Q-yCRplgnNUNm2Ini3-Z4",base_url="https://generativelanguage.googleapis.com/v1beta/openai/" )

    # 2. Create OpenAIChatCompletionsModel with the client
    model = OpenAIChatCompletionsModel(
        model=model_name,
        openai_client=client
    )

    # 3. Setup RunConfig with model
    run_config = RunConfig(model=model)

    # 4. Create Agent with instructions, model settings, and direct tool registration
    agent = Agent(
        name="TaskAssistant",
        instructions=SYSTEM_INSTRUCTIONS,
        model_settings=ModelSettings(tool_choice="auto"),
        tools=[add_task, list_tasks, complete_task, delete_task, update_task]
    )

    # 5. Use Runner.run() for stateless execution (class method, not instance)
    result = await Runner.run(
        starting_agent=agent,
        input=messages,
        run_config=run_config
    )

    # Extract response and tool information from RunResult
    assistant_response = result.final_output if result.final_output else "I'm sorry, I couldn't process that request."

    # Extract tool calls from new_items
    tool_calls = []
    tool_responses = []

    for item in result.new_items:
        # Check if item is a tool call
        if hasattr(item, 'type') and 'tool' in str(item.type).lower():
            tool_info = {
                "tool": getattr(item, 'name', 'unknown'),
                "arguments": getattr(item, 'arguments', {})
            }
            tool_calls.append(tool_info)

    return {
        "response": str(assistant_response),
        "tool_calls": tool_calls,
        "tool_responses": tool_responses
    }

