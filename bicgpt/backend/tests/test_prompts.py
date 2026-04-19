from app.llm.prompts import (
    CREATE_DASHBOARD_SCHEMA,
    PYTHON_RUN_SCHEMA,
    SYSTEM_PROMPT,
    TOOL_SCHEMAS,
)


def test_tool_schemas_shape():
    assert TOOL_SCHEMAS == [PYTHON_RUN_SCHEMA, CREATE_DASHBOARD_SCHEMA]
    for schema in TOOL_SCHEMAS:
        assert schema["type"] == "function"
        fn = schema["function"]
        assert fn["name"]
        assert fn["description"]
        assert fn["parameters"]["type"] == "object"


def test_system_prompt_mentions_tools():
    assert "python_run" in SYSTEM_PROMPT
    assert "create_dashboard" in SYSTEM_PROMPT
