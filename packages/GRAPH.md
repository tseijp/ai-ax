# package graph

`packages/` 以下の 196 package を import から機械的に生成した graph です (2026-11-24)。四角が declarative、丸が procedural です。

```mermaid
graph TD
        _ai_ax_client["@ai-ax/client"]
        _ai_ax_client_db["@ai-ax/client-db"]
        _ai_ax_client_db_compiler["@ai-ax/client-db-compiler"]
        _ai_ax_client_db_compiler_parse["@ai-ax/client-db-compiler-parse"]
        _ai_ax_client_db_compiler_parse_csv(["@ai-ax/client-db-compiler-parse-csv"])
        _ai_ax_client_db_compiler_plan["@ai-ax/client-db-compiler-plan"]
        _ai_ax_client_db_compiler_plan_cursor(["@ai-ax/client-db-compiler-plan-cursor"])
        _ai_ax_client_db_compiler_plan_name(["@ai-ax/client-db-compiler-plan-name"])
        _ai_ax_client_db_compiler_share(["@ai-ax/client-db-compiler-share"])
        _ai_ax_client_db_executer["@ai-ax/client-db-executer"]
        _ai_ax_client_db_executer_dom["@ai-ax/client-db-executer-dom"]
        _ai_ax_client_db_executer_state["@ai-ax/client-db-executer-state"]
        _ai_ax_client_db_executer_state_wire["@ai-ax/client-db-executer-state-wire"]
        _ai_ax_client_db_executer_share(["@ai-ax/client-db-executer-share"])
        _ai_ax_client_db_share(["@ai-ax/client-db-share"])
        _ai_ax_client_ui["@ai-ax/client-ui"]
        _ai_ax_client_ui_chat["@ai-ax/client-ui-chat"]
        _ai_ax_client_ui_chat_compiler["@ai-ax/client-ui-chat-compiler"]
        _ai_ax_client_ui_chat_compiler_parse["@ai-ax/client-ui-chat-compiler-parse"]
        _ai_ax_client_ui_chat_compiler_parse_items(["@ai-ax/client-ui-chat-compiler-parse-items"])
        _ai_ax_client_ui_chat_compiler_plan["@ai-ax/client-ui-chat-compiler-plan"]
        _ai_ax_client_ui_chat_compiler_plan_deck["@ai-ax/client-ui-chat-compiler-plan-deck"]
        _ai_ax_client_ui_chat_compiler_plan_deck_habit(["@ai-ax/client-ui-chat-compiler-plan-deck-habit"])
        _ai_ax_client_ui_chat_compiler_plan_deck_history(["@ai-ax/client-ui-chat-compiler-plan-deck-history"])
        _ai_ax_client_ui_chat_compiler_plan_turn["@ai-ax/client-ui-chat-compiler-plan-turn"]
        _ai_ax_client_ui_chat_compiler_plan_turn_speech(["@ai-ax/client-ui-chat-compiler-plan-turn-speech"])
        _ai_ax_client_ui_chat_compiler_plan_turn_talk(["@ai-ax/client-ui-chat-compiler-plan-turn-talk"])
        _ai_ax_client_ui_chat_compiler_plan_share(["@ai-ax/client-ui-chat-compiler-plan-share"])
        _ai_ax_client_ui_chat_executer["@ai-ax/client-ui-chat-executer"]
        _ai_ax_client_ui_chat_executer_dom["@ai-ax/client-ui-chat-executer-dom"]
        _ai_ax_client_ui_chat_executer_voice["@ai-ax/client-ui-chat-executer-voice"]
        _ai_ax_client_ui_chat_executer_wire["@ai-ax/client-ui-chat-executer-wire"]
        _ai_ax_client_ui_chat_share(["@ai-ax/client-ui-chat-share"])
        _ai_ax_client_ui_drive["@ai-ax/client-ui-drive"]
        _ai_ax_client_ui_drive_compiler["@ai-ax/client-ui-drive-compiler"]
        _ai_ax_client_ui_drive_compiler_parse["@ai-ax/client-ui-drive-compiler-parse"]
        _ai_ax_client_ui_drive_compiler_parse_keys(["@ai-ax/client-ui-drive-compiler-parse-keys"])
        _ai_ax_client_ui_drive_compiler_plan["@ai-ax/client-ui-drive-compiler-plan"]
        _ai_ax_client_ui_drive_compiler_plan_file["@ai-ax/client-ui-drive-compiler-plan-file"]
        _ai_ax_client_ui_drive_compiler_plan_nav["@ai-ax/client-ui-drive-compiler-plan-nav"]
        _ai_ax_client_ui_drive_compiler_plan_share(["@ai-ax/client-ui-drive-compiler-plan-share"])
        _ai_ax_client_ui_drive_executer["@ai-ax/client-ui-drive-executer"]
        _ai_ax_client_ui_drive_executer_dom["@ai-ax/client-ui-drive-executer-dom"]
        _ai_ax_client_ui_drive_executer_dom_rows(["@ai-ax/client-ui-drive-executer-dom-rows"])
        _ai_ax_client_ui_drive_executer_route["@ai-ax/client-ui-drive-executer-route"]
        _ai_ax_client_ui_drive_executer_gesture(["@ai-ax/client-ui-drive-executer-gesture"])
        _ai_ax_client_ui_drive_share(["@ai-ax/client-ui-drive-share"])
        _ai_ax_client_ui_excel["@ai-ax/client-ui-excel"]
        _ai_ax_client_ui_excel_compiler["@ai-ax/client-ui-excel-compiler"]
        _ai_ax_client_ui_excel_compiler_parse["@ai-ax/client-ui-excel-compiler-parse"]
        _ai_ax_client_ui_excel_compiler_plan["@ai-ax/client-ui-excel-compiler-plan"]
        _ai_ax_client_ui_excel_compiler_plan_query(["@ai-ax/client-ui-excel-compiler-plan-query"])
        _ai_ax_client_ui_excel_executer["@ai-ax/client-ui-excel-executer"]
        _ai_ax_client_ui_excel_executer_dom["@ai-ax/client-ui-excel-executer-dom"]
        _ai_ax_client_ui_excel_share(["@ai-ax/client-ui-excel-share"])
        _ai_ax_client_ui_form["@ai-ax/client-ui-form"]
        _ai_ax_client_ui_form_compiler["@ai-ax/client-ui-form-compiler"]
        _ai_ax_client_ui_form_compiler_parse["@ai-ax/client-ui-form-compiler-parse"]
        _ai_ax_client_ui_form_compiler_plan["@ai-ax/client-ui-form-compiler-plan"]
        _ai_ax_client_ui_form_compiler_plan_row(["@ai-ax/client-ui-form-compiler-plan-row"])
        _ai_ax_client_ui_form_executer["@ai-ax/client-ui-form-executer"]
        _ai_ax_client_ui_form_executer_dom["@ai-ax/client-ui-form-executer-dom"]
        _ai_ax_client_ui_form_share(["@ai-ax/client-ui-form-share"])
        _ai_ax_client_ui_plan["@ai-ax/client-ui-plan"]
        _ai_ax_client_ui_plan_compiler["@ai-ax/client-ui-plan-compiler"]
        _ai_ax_client_ui_plan_compiler_parse["@ai-ax/client-ui-plan-compiler-parse"]
        _ai_ax_client_ui_plan_compiler_plan["@ai-ax/client-ui-plan-compiler-plan"]
        _ai_ax_client_ui_plan_compiler_plan_date(["@ai-ax/client-ui-plan-compiler-plan-date"])
        _ai_ax_client_ui_plan_executer["@ai-ax/client-ui-plan-executer"]
        _ai_ax_client_ui_plan_executer_dom["@ai-ax/client-ui-plan-executer-dom"]
        _ai_ax_client_ui_plan_share(["@ai-ax/client-ui-plan-share"])
        _ai_ax_client_ui_slide["@ai-ax/client-ui-slide"]
        _ai_ax_client_ui_slide_compiler["@ai-ax/client-ui-slide-compiler"]
        _ai_ax_client_ui_slide_compiler_parse["@ai-ax/client-ui-slide-compiler-parse"]
        _ai_ax_client_ui_slide_compiler_plan["@ai-ax/client-ui-slide-compiler-plan"]
        _ai_ax_client_ui_slide_compiler_plan_grid(["@ai-ax/client-ui-slide-compiler-plan-grid"])
        _ai_ax_client_ui_slide_executer["@ai-ax/client-ui-slide-executer"]
        _ai_ax_client_ui_slide_executer_dom["@ai-ax/client-ui-slide-executer-dom"]
        _ai_ax_client_ui_slide_share(["@ai-ax/client-ui-slide-share"])
        _ai_ax_client_ui_share(["@ai-ax/client-ui-share"])
        ai_ax["ai-ax"]
        _ai_ax_core_compiler["@ai-ax/core-compiler"]
        _ai_ax_core_compiler_parse["@ai-ax/core-compiler-parse"]
        _ai_ax_core_compiler_parse_check(["@ai-ax/core-compiler-parse-check"])
        _ai_ax_core_compiler_plan["@ai-ax/core-compiler-plan"]
        _ai_ax_core_compiler_plan_side(["@ai-ax/core-compiler-plan-side"])
        _ai_ax_core_compiler_share(["@ai-ax/core-compiler-share"])
        _ai_ax_core_executer["@ai-ax/core-executer"]
        _ai_ax_core_executer_tree["@ai-ax/core-executer-tree"]
        _ai_ax_core_executer_tree_wire["@ai-ax/core-executer-tree-wire"]
        _ai_ax_core_executer_share(["@ai-ax/core-executer-share"])
        _ai_ax_core_share(["@ai-ax/core-share"])
        _ai_ax_hono["@ai-ax/hono"]
        _ai_ax_hono_compiler["@ai-ax/hono-compiler"]
        _ai_ax_hono_compiler_parse["@ai-ax/hono-compiler-parse"]
        _ai_ax_hono_compiler_parse_path(["@ai-ax/hono-compiler-parse-path"])
        _ai_ax_hono_compiler_plan["@ai-ax/hono-compiler-plan"]
        _ai_ax_hono_compiler_plan_guard(["@ai-ax/hono-compiler-plan-guard"])
        _ai_ax_hono_compiler_share(["@ai-ax/hono-compiler-share"])
        _ai_ax_hono_executer["@ai-ax/hono-executer"]
        _ai_ax_hono_executer_auth["@ai-ax/hono-executer-auth"]
        _ai_ax_hono_executer_relay["@ai-ax/hono-executer-relay"]
        _ai_ax_hono_executer_share(["@ai-ax/hono-executer-share"])
        _ai_ax_hono_share(["@ai-ax/hono-share"])
        _ai_ax_server["@ai-ax/server"]
        _ai_ax_server_ai["@ai-ax/server-ai"]
        _ai_ax_server_ai_compiler["@ai-ax/server-ai-compiler"]
        _ai_ax_server_ai_compiler_parse["@ai-ax/server-ai-compiler-parse"]
        _ai_ax_server_ai_compiler_parse_check(["@ai-ax/server-ai-compiler-parse-check"])
        _ai_ax_server_ai_compiler_plan["@ai-ax/server-ai-compiler-plan"]
        _ai_ax_server_ai_compiler_plan_body(["@ai-ax/server-ai-compiler-plan-body"])
        _ai_ax_server_ai_compiler_share(["@ai-ax/server-ai-compiler-share"])
        _ai_ax_server_ai_executer["@ai-ax/server-ai-executer"]
        _ai_ax_server_ai_executer_claude["@ai-ax/server-ai-executer-claude"]
        _ai_ax_server_ai_executer_claude_sse(["@ai-ax/server-ai-executer-claude-sse"])
        _ai_ax_server_ai_executer_sandbox["@ai-ax/server-ai-executer-sandbox"]
        _ai_ax_server_ai_executer_sandbox_wrap(["@ai-ax/server-ai-executer-sandbox-wrap"])
        _ai_ax_server_ai_executer_share(["@ai-ax/server-ai-executer-share"])
        _ai_ax_server_ai_share(["@ai-ax/server-ai-share"])
        _ai_ax_server_db["@ai-ax/server-db"]
        _ai_ax_server_db_compiler["@ai-ax/server-db-compiler"]
        _ai_ax_server_db_compiler_parse["@ai-ax/server-db-compiler-parse"]
        _ai_ax_server_db_compiler_parse_check(["@ai-ax/server-db-compiler-parse-check"])
        _ai_ax_server_db_compiler_plan["@ai-ax/server-db-compiler-plan"]
        _ai_ax_server_db_compiler_plan_sync["@ai-ax/server-db-compiler-plan-sync"]
        _ai_ax_server_db_compiler_plan_write["@ai-ax/server-db-compiler-plan-write"]
        _ai_ax_server_db_compiler_plan_write_table["@ai-ax/server-db-compiler-plan-write-table"]
        _ai_ax_server_db_compiler_plan_share(["@ai-ax/server-db-compiler-plan-share"])
        _ai_ax_server_db_compiler_share(["@ai-ax/server-db-compiler-share"])
        _ai_ax_server_db_executer["@ai-ax/server-db-executer"]
        _ai_ax_server_db_executer_sqlite["@ai-ax/server-db-executer-sqlite"]
        _ai_ax_server_db_executer_sqlite_page["@ai-ax/server-db-executer-sqlite-page"]
        _ai_ax_server_db_executer_sqlite_page_store["@ai-ax/server-db-executer-sqlite-page-store"]
        _ai_ax_server_db_executer_sqlite_page_store_codec(["@ai-ax/server-db-executer-sqlite-page-store-codec"])
        _ai_ax_server_db_executer_sqlite_page_frame(["@ai-ax/server-db-executer-sqlite-page-frame"])
        _ai_ax_server_db_executer_sqlite_guard(["@ai-ax/server-db-executer-sqlite-guard"])
        _ai_ax_server_db_executer_tree["@ai-ax/server-db-executer-tree"]
        _ai_ax_server_db_executer_share(["@ai-ax/server-db-executer-share"])
        _ai_ax_server_db_share(["@ai-ax/server-db-share"])
        _ai_ax_server_drive["@ai-ax/server-drive"]
        _ai_ax_server_drive_compiler["@ai-ax/server-drive-compiler"]
        _ai_ax_server_drive_compiler_parse["@ai-ax/server-drive-compiler-parse"]
        _ai_ax_server_drive_compiler_parse_check(["@ai-ax/server-drive-compiler-parse-check"])
        _ai_ax_server_drive_compiler_plan["@ai-ax/server-drive-compiler-plan"]
        _ai_ax_server_drive_compiler_plan_name(["@ai-ax/server-drive-compiler-plan-name"])
        _ai_ax_server_drive_executer["@ai-ax/server-drive-executer"]
        _ai_ax_server_drive_executer_tree["@ai-ax/server-drive-executer-tree"]
        _ai_ax_server_drive_executer_tree_entry(["@ai-ax/server-drive-executer-tree-entry"])
        _ai_ax_server_drive_share(["@ai-ax/server-drive-share"])
        _ai_ax_test["@ai-ax/test"]
        _ai_ax_test_ai["@ai-ax/test-ai"]
        _ai_ax_test_ai_compiler["@ai-ax/test-ai-compiler"]
        _ai_ax_test_ai_compiler_parse["@ai-ax/test-ai-compiler-parse"]
        _ai_ax_test_ai_compiler_parse_tmp["@ai-ax/test-ai-compiler-parse-tmp"]
        _ai_ax_test_ai_compiler_parse_procedural_tmp(["@ai-ax/test-ai-compiler-parse-procedural-tmp"])
        _ai_ax_test_ai_compiler_plan["@ai-ax/test-ai-compiler-plan"]
        _ai_ax_test_ai_compiler_plan_tmp["@ai-ax/test-ai-compiler-plan-tmp"]
        _ai_ax_test_ai_compiler_plan_procedural_tmp(["@ai-ax/test-ai-compiler-plan-procedural-tmp"])
        _ai_ax_test_ai_compiler_share(["@ai-ax/test-ai-compiler-share"])
        _ai_ax_test_ai_executer["@ai-ax/test-ai-executer"]
        _ai_ax_test_ai_executer_tmp["@ai-ax/test-ai-executer-tmp"]
        _ai_ax_test_ai_executer_tmp_tmp["@ai-ax/test-ai-executer-tmp-tmp"]
        _ai_ax_test_ai_executer_tmp_procedural_tmp(["@ai-ax/test-ai-executer-tmp-procedural-tmp"])
        _ai_ax_test_ai_executer_share(["@ai-ax/test-ai-executer-share"])
        _ai_ax_test_ai_share(["@ai-ax/test-ai-share"])
        _ai_ax_test_db["@ai-ax/test-db"]
        _ai_ax_test_db_compiler["@ai-ax/test-db-compiler"]
        _ai_ax_test_db_compiler_parse["@ai-ax/test-db-compiler-parse"]
        _ai_ax_test_db_compiler_parse_tmp["@ai-ax/test-db-compiler-parse-tmp"]
        _ai_ax_test_db_compiler_parse_procedural_tmp(["@ai-ax/test-db-compiler-parse-procedural-tmp"])
        _ai_ax_test_db_compiler_plan["@ai-ax/test-db-compiler-plan"]
        _ai_ax_test_db_compiler_plan_tmp["@ai-ax/test-db-compiler-plan-tmp"]
        _ai_ax_test_db_compiler_plan_procedural_tmp(["@ai-ax/test-db-compiler-plan-procedural-tmp"])
        _ai_ax_test_db_compiler_share(["@ai-ax/test-db-compiler-share"])
        _ai_ax_test_db_executer["@ai-ax/test-db-executer"]
        _ai_ax_test_db_executer_tmp["@ai-ax/test-db-executer-tmp"]
        _ai_ax_test_db_executer_tmp_tmp["@ai-ax/test-db-executer-tmp-tmp"]
        _ai_ax_test_db_executer_tmp_procedural_tmp(["@ai-ax/test-db-executer-tmp-procedural-tmp"])
        _ai_ax_test_db_executer_share(["@ai-ax/test-db-executer-share"])
        _ai_ax_test_db_share(["@ai-ax/test-db-share"])
        _ai_ax_test_ui["@ai-ax/test-ui"]
        _ai_ax_test_ui_compiler["@ai-ax/test-ui-compiler"]
        _ai_ax_test_ui_compiler_parse["@ai-ax/test-ui-compiler-parse"]
        _ai_ax_test_ui_compiler_parse_tmp["@ai-ax/test-ui-compiler-parse-tmp"]
        _ai_ax_test_ui_compiler_parse_procedural_tmp(["@ai-ax/test-ui-compiler-parse-procedural-tmp"])
        _ai_ax_test_ui_compiler_plan["@ai-ax/test-ui-compiler-plan"]
        _ai_ax_test_ui_compiler_plan_tmp["@ai-ax/test-ui-compiler-plan-tmp"]
        _ai_ax_test_ui_compiler_plan_procedural_tmp(["@ai-ax/test-ui-compiler-plan-procedural-tmp"])
        _ai_ax_test_ui_compiler_share(["@ai-ax/test-ui-compiler-share"])
        _ai_ax_test_ui_executer["@ai-ax/test-ui-executer"]
        _ai_ax_test_ui_executer_tmp["@ai-ax/test-ui-executer-tmp"]
        _ai_ax_test_ui_executer_tmp_tmp["@ai-ax/test-ui-executer-tmp-tmp"]
        _ai_ax_test_ui_executer_tmp_procedural_tmp(["@ai-ax/test-ui-executer-tmp-procedural-tmp"])
        _ai_ax_test_ui_executer_share(["@ai-ax/test-ui-executer-share"])
        _ai_ax_test_ui_share(["@ai-ax/test-ui-share"])
        _ai_ax_share(["@ai-ax/share"])
        _ai_ax_client --> _ai_ax_share
        _ai_ax_client_db --> _ai_ax_client_db_compiler
        _ai_ax_client_db --> _ai_ax_client_db_executer
        _ai_ax_client_db --> _ai_ax_client_db_share
        _ai_ax_client_db --> _ai_ax_share
        _ai_ax_client_db_compiler --> _ai_ax_client_db_compiler_parse
        _ai_ax_client_db_compiler --> _ai_ax_client_db_compiler_plan
        _ai_ax_client_db_compiler --> _ai_ax_client_db_share
        _ai_ax_client_db_compiler --> _ai_ax_share
        _ai_ax_client_db_compiler_parse --> _ai_ax_client_db_compiler_parse_csv
        _ai_ax_client_db_compiler_parse --> _ai_ax_client_db_share
        _ai_ax_client_db_compiler_plan --> _ai_ax_client_db_compiler_plan_cursor
        _ai_ax_client_db_compiler_plan --> _ai_ax_client_db_compiler_plan_name
        _ai_ax_client_db_compiler_plan --> _ai_ax_client_db_compiler_share
        _ai_ax_client_db_compiler_plan --> _ai_ax_client_db_share
        _ai_ax_client_db_compiler_plan --> _ai_ax_share
        _ai_ax_client_db_compiler_plan_cursor --> _ai_ax_client_db_share
        _ai_ax_client_db_compiler_share --> _ai_ax_client_db_share
        _ai_ax_client_db_compiler_share --> _ai_ax_share
        _ai_ax_client_db_executer --> _ai_ax_client_db_executer_dom
        _ai_ax_client_db_executer --> _ai_ax_client_db_executer_state
        _ai_ax_client_db_executer --> _ai_ax_client_db_share
        _ai_ax_client_db_executer --> _ai_ax_share
        _ai_ax_client_db_executer_dom --> _ai_ax_client_db_executer_share
        _ai_ax_client_db_executer_dom --> _ai_ax_client_db_share
        _ai_ax_client_db_executer_dom --> _ai_ax_share
        _ai_ax_client_db_executer_state --> _ai_ax_client_db_executer_state_wire
        _ai_ax_client_db_executer_state --> _ai_ax_client_db_share
        _ai_ax_client_db_executer_state_wire --> _ai_ax_client_db_share
        _ai_ax_client_ui --> _ai_ax_client_ui_chat
        _ai_ax_client_ui --> _ai_ax_client_ui_drive
        _ai_ax_client_ui --> _ai_ax_client_ui_excel
        _ai_ax_client_ui --> _ai_ax_client_ui_form
        _ai_ax_client_ui --> _ai_ax_client_ui_plan
        _ai_ax_client_ui --> _ai_ax_client_ui_share
        _ai_ax_client_ui --> _ai_ax_client_ui_slide
        _ai_ax_client_ui_chat --> _ai_ax_client_ui_chat_compiler
        _ai_ax_client_ui_chat --> _ai_ax_client_ui_chat_executer
        _ai_ax_client_ui_chat --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat --> _ai_ax_client_ui_share
        _ai_ax_client_ui_chat --> _ai_ax_share
        _ai_ax_client_ui_chat_compiler --> _ai_ax_client_ui_chat_compiler_parse
        _ai_ax_client_ui_chat_compiler --> _ai_ax_client_ui_chat_compiler_plan
        _ai_ax_client_ui_chat_compiler --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_compiler --> _ai_ax_share
        _ai_ax_client_ui_chat_compiler_parse --> _ai_ax_client_ui_chat_compiler_parse_items
        _ai_ax_client_ui_chat_compiler_parse --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_compiler_parse_items --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_compiler_plan --> _ai_ax_client_ui_chat_compiler_plan_deck
        _ai_ax_client_ui_chat_compiler_plan --> _ai_ax_client_ui_chat_compiler_plan_share
        _ai_ax_client_ui_chat_compiler_plan --> _ai_ax_client_ui_chat_compiler_plan_turn
        _ai_ax_client_ui_chat_compiler_plan --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_compiler_plan --> _ai_ax_client_ui_share
        _ai_ax_client_ui_chat_compiler_plan --> _ai_ax_share
        _ai_ax_client_ui_chat_compiler_plan_deck --> _ai_ax_client_ui_chat_compiler_plan_deck_habit
        _ai_ax_client_ui_chat_compiler_plan_deck --> _ai_ax_client_ui_chat_compiler_plan_deck_history
        _ai_ax_client_ui_chat_compiler_plan_deck --> _ai_ax_client_ui_chat_compiler_plan_share
        _ai_ax_client_ui_chat_compiler_plan_deck --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_compiler_plan_deck --> _ai_ax_client_ui_share
        _ai_ax_client_ui_chat_compiler_plan_deck --> _ai_ax_share
        _ai_ax_client_ui_chat_compiler_plan_deck_habit --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_compiler_plan_deck_history --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_compiler_plan_share --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_compiler_plan_share --> _ai_ax_share
        _ai_ax_client_ui_chat_compiler_plan_turn --> _ai_ax_client_ui_chat_compiler_plan_share
        _ai_ax_client_ui_chat_compiler_plan_turn --> _ai_ax_client_ui_chat_compiler_plan_turn_speech
        _ai_ax_client_ui_chat_compiler_plan_turn --> _ai_ax_client_ui_chat_compiler_plan_turn_talk
        _ai_ax_client_ui_chat_compiler_plan_turn --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_compiler_plan_turn --> _ai_ax_client_ui_share
        _ai_ax_client_ui_chat_compiler_plan_turn --> _ai_ax_share
        _ai_ax_client_ui_chat_compiler_plan_turn_talk --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_executer --> _ai_ax_client_ui_chat_executer_dom
        _ai_ax_client_ui_chat_executer --> _ai_ax_client_ui_chat_executer_voice
        _ai_ax_client_ui_chat_executer --> _ai_ax_client_ui_chat_executer_wire
        _ai_ax_client_ui_chat_executer --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_executer --> _ai_ax_client_ui_share
        _ai_ax_client_ui_chat_executer_dom --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_executer_dom --> _ai_ax_client_ui_share
        _ai_ax_client_ui_chat_executer_dom --> _ai_ax_share
        _ai_ax_client_ui_chat_executer_voice --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_executer_voice --> _ai_ax_client_ui_share
        _ai_ax_client_ui_chat_executer_wire --> _ai_ax_client_ui_chat_share
        _ai_ax_client_ui_chat_executer_wire --> _ai_ax_client_ui_share
        _ai_ax_client_ui_chat_executer_wire --> _ai_ax_share
        _ai_ax_client_ui_drive --> _ai_ax_client_ui_drive_compiler
        _ai_ax_client_ui_drive --> _ai_ax_client_ui_drive_executer
        _ai_ax_client_ui_drive --> _ai_ax_client_ui_drive_share
        _ai_ax_client_ui_drive --> _ai_ax_client_ui_share
        _ai_ax_client_ui_drive --> _ai_ax_share
        _ai_ax_client_ui_drive_compiler --> _ai_ax_client_ui_drive_compiler_parse
        _ai_ax_client_ui_drive_compiler --> _ai_ax_client_ui_drive_compiler_plan
        _ai_ax_client_ui_drive_compiler --> _ai_ax_client_ui_drive_share
        _ai_ax_client_ui_drive_compiler --> _ai_ax_share
        _ai_ax_client_ui_drive_compiler_parse --> _ai_ax_client_ui_drive_compiler_parse_keys
        _ai_ax_client_ui_drive_compiler_parse --> _ai_ax_client_ui_drive_share
        _ai_ax_client_ui_drive_compiler_plan --> _ai_ax_client_ui_drive_compiler_plan_file
        _ai_ax_client_ui_drive_compiler_plan --> _ai_ax_client_ui_drive_compiler_plan_nav
        _ai_ax_client_ui_drive_compiler_plan --> _ai_ax_client_ui_drive_compiler_plan_share
        _ai_ax_client_ui_drive_compiler_plan --> _ai_ax_client_ui_drive_share
        _ai_ax_client_ui_drive_compiler_plan --> _ai_ax_client_ui_share
        _ai_ax_client_ui_drive_compiler_plan --> _ai_ax_share
        _ai_ax_client_ui_drive_compiler_plan_file --> _ai_ax_client_ui_drive_compiler_plan_share
        _ai_ax_client_ui_drive_compiler_plan_file --> _ai_ax_client_ui_drive_share
        _ai_ax_client_ui_drive_compiler_plan_file --> _ai_ax_client_ui_share
        _ai_ax_client_ui_drive_compiler_plan_file --> _ai_ax_share
        _ai_ax_client_ui_drive_compiler_plan_nav --> _ai_ax_client_ui_drive_compiler_plan_share
        _ai_ax_client_ui_drive_compiler_plan_nav --> _ai_ax_client_ui_drive_share
        _ai_ax_client_ui_drive_compiler_plan_nav --> _ai_ax_client_ui_share
        _ai_ax_client_ui_drive_compiler_plan_nav --> _ai_ax_share
        _ai_ax_client_ui_drive_compiler_plan_share --> _ai_ax_client_ui_drive_share
        _ai_ax_client_ui_drive_compiler_plan_share --> _ai_ax_client_ui_share
        _ai_ax_client_ui_drive_compiler_plan_share --> _ai_ax_share
        _ai_ax_client_ui_drive_executer --> _ai_ax_client_ui_drive_executer_dom
        _ai_ax_client_ui_drive_executer --> _ai_ax_client_ui_drive_executer_gesture
        _ai_ax_client_ui_drive_executer --> _ai_ax_client_ui_drive_executer_route
        _ai_ax_client_ui_drive_executer --> _ai_ax_client_ui_share
        _ai_ax_client_ui_drive_executer_dom --> _ai_ax_client_ui_drive_executer_dom_rows
        _ai_ax_client_ui_drive_executer_dom --> _ai_ax_client_ui_drive_share
        _ai_ax_client_ui_drive_executer_dom --> _ai_ax_client_ui_share
        _ai_ax_client_ui_drive_executer_dom_rows --> _ai_ax_client_ui_drive_share
        _ai_ax_client_ui_drive_executer_dom_rows --> _ai_ax_share
        _ai_ax_client_ui_drive_executer_gesture --> _ai_ax_client_ui_drive_share
        _ai_ax_client_ui_drive_executer_gesture --> _ai_ax_client_ui_share
        _ai_ax_client_ui_drive_executer_gesture --> _ai_ax_share
        _ai_ax_client_ui_drive_executer_route --> _ai_ax_client_ui_drive_share
        _ai_ax_client_ui_drive_executer_route --> _ai_ax_client_ui_share
        _ai_ax_client_ui_drive_share --> _ai_ax_share
        _ai_ax_client_ui_excel --> _ai_ax_client_ui_excel_compiler
        _ai_ax_client_ui_excel --> _ai_ax_client_ui_excel_executer
        _ai_ax_client_ui_excel --> _ai_ax_client_ui_excel_share
        _ai_ax_client_ui_excel --> _ai_ax_client_ui_share
        _ai_ax_client_ui_excel --> _ai_ax_share
        _ai_ax_client_ui_excel_compiler --> _ai_ax_client_ui_excel_compiler_parse
        _ai_ax_client_ui_excel_compiler --> _ai_ax_client_ui_excel_compiler_plan
        _ai_ax_client_ui_excel_compiler --> _ai_ax_client_ui_excel_share
        _ai_ax_client_ui_excel_compiler --> _ai_ax_share
        _ai_ax_client_ui_excel_compiler_parse --> _ai_ax_client_ui_excel_share
        _ai_ax_client_ui_excel_compiler_plan --> _ai_ax_client_ui_excel_compiler_plan_query
        _ai_ax_client_ui_excel_compiler_plan --> _ai_ax_client_ui_excel_share
        _ai_ax_client_ui_excel_compiler_plan --> _ai_ax_client_ui_share
        _ai_ax_client_ui_excel_compiler_plan --> _ai_ax_share
        _ai_ax_client_ui_excel_executer --> _ai_ax_client_ui_excel_executer_dom
        _ai_ax_client_ui_excel_executer --> _ai_ax_client_ui_share
        _ai_ax_client_ui_excel_executer_dom --> _ai_ax_client_ui_excel_share
        _ai_ax_client_ui_excel_executer_dom --> _ai_ax_client_ui_share
        _ai_ax_client_ui_form --> _ai_ax_client_ui_form_compiler
        _ai_ax_client_ui_form --> _ai_ax_client_ui_form_executer
        _ai_ax_client_ui_form --> _ai_ax_client_ui_form_share
        _ai_ax_client_ui_form --> _ai_ax_client_ui_share
        _ai_ax_client_ui_form --> _ai_ax_share
        _ai_ax_client_ui_form_compiler --> _ai_ax_client_ui_form_compiler_parse
        _ai_ax_client_ui_form_compiler --> _ai_ax_client_ui_form_compiler_plan
        _ai_ax_client_ui_form_compiler --> _ai_ax_client_ui_form_share
        _ai_ax_client_ui_form_compiler --> _ai_ax_share
        _ai_ax_client_ui_form_compiler_parse --> _ai_ax_client_ui_form_share
        _ai_ax_client_ui_form_compiler_plan --> _ai_ax_client_ui_form_compiler_plan_row
        _ai_ax_client_ui_form_compiler_plan --> _ai_ax_client_ui_form_share
        _ai_ax_client_ui_form_compiler_plan --> _ai_ax_client_ui_share
        _ai_ax_client_ui_form_compiler_plan --> _ai_ax_share
        _ai_ax_client_ui_form_executer --> _ai_ax_client_ui_form_executer_dom
        _ai_ax_client_ui_form_executer --> _ai_ax_client_ui_share
        _ai_ax_client_ui_form_executer_dom --> _ai_ax_client_ui_form_share
        _ai_ax_client_ui_form_executer_dom --> _ai_ax_client_ui_share
        _ai_ax_client_ui_plan --> _ai_ax_client_ui_plan_compiler
        _ai_ax_client_ui_plan --> _ai_ax_client_ui_plan_executer
        _ai_ax_client_ui_plan --> _ai_ax_client_ui_plan_share
        _ai_ax_client_ui_plan --> _ai_ax_client_ui_share
        _ai_ax_client_ui_plan --> _ai_ax_share
        _ai_ax_client_ui_plan_compiler --> _ai_ax_client_ui_plan_compiler_parse
        _ai_ax_client_ui_plan_compiler --> _ai_ax_client_ui_plan_compiler_plan
        _ai_ax_client_ui_plan_compiler --> _ai_ax_client_ui_plan_share
        _ai_ax_client_ui_plan_compiler --> _ai_ax_share
        _ai_ax_client_ui_plan_compiler_parse --> _ai_ax_client_ui_plan_share
        _ai_ax_client_ui_plan_compiler_plan --> _ai_ax_client_ui_plan_compiler_plan_date
        _ai_ax_client_ui_plan_compiler_plan --> _ai_ax_client_ui_plan_share
        _ai_ax_client_ui_plan_compiler_plan --> _ai_ax_client_ui_share
        _ai_ax_client_ui_plan_compiler_plan --> _ai_ax_share
        _ai_ax_client_ui_plan_executer --> _ai_ax_client_ui_plan_executer_dom
        _ai_ax_client_ui_plan_executer --> _ai_ax_client_ui_share
        _ai_ax_client_ui_plan_executer_dom --> _ai_ax_client_ui_plan_share
        _ai_ax_client_ui_plan_executer_dom --> _ai_ax_client_ui_share
        _ai_ax_client_ui_share --> _ai_ax_share
        _ai_ax_client_ui_slide --> _ai_ax_client_ui_share
        _ai_ax_client_ui_slide --> _ai_ax_client_ui_slide_compiler
        _ai_ax_client_ui_slide --> _ai_ax_client_ui_slide_executer
        _ai_ax_client_ui_slide --> _ai_ax_client_ui_slide_share
        _ai_ax_client_ui_slide --> _ai_ax_share
        _ai_ax_client_ui_slide_compiler --> _ai_ax_client_ui_slide_compiler_parse
        _ai_ax_client_ui_slide_compiler --> _ai_ax_client_ui_slide_compiler_plan
        _ai_ax_client_ui_slide_compiler --> _ai_ax_client_ui_slide_share
        _ai_ax_client_ui_slide_compiler --> _ai_ax_share
        _ai_ax_client_ui_slide_compiler_parse --> _ai_ax_client_ui_slide_share
        _ai_ax_client_ui_slide_compiler_plan --> _ai_ax_client_ui_share
        _ai_ax_client_ui_slide_compiler_plan --> _ai_ax_client_ui_slide_compiler_plan_grid
        _ai_ax_client_ui_slide_compiler_plan --> _ai_ax_client_ui_slide_share
        _ai_ax_client_ui_slide_compiler_plan --> _ai_ax_share
        _ai_ax_client_ui_slide_executer --> _ai_ax_client_ui_share
        _ai_ax_client_ui_slide_executer --> _ai_ax_client_ui_slide_executer_dom
        _ai_ax_client_ui_slide_executer_dom --> _ai_ax_client_ui_share
        _ai_ax_client_ui_slide_executer_dom --> _ai_ax_client_ui_slide_share
        _ai_ax_core_compiler --> _ai_ax_core_compiler_parse
        _ai_ax_core_compiler --> _ai_ax_core_compiler_plan
        _ai_ax_core_compiler --> _ai_ax_core_compiler_share
        _ai_ax_core_compiler --> _ai_ax_share
        _ai_ax_core_compiler_parse --> _ai_ax_core_compiler_parse_check
        _ai_ax_core_compiler_parse --> _ai_ax_core_share
        _ai_ax_core_compiler_parse --> _ai_ax_share
        _ai_ax_core_compiler_plan --> _ai_ax_core_compiler_plan_side
        _ai_ax_core_compiler_plan --> _ai_ax_core_share
        _ai_ax_core_compiler_plan --> _ai_ax_share
        _ai_ax_core_compiler_plan_side --> _ai_ax_core_share
        _ai_ax_core_executer --> _ai_ax_core_executer_share
        _ai_ax_core_executer --> _ai_ax_core_executer_tree
        _ai_ax_core_executer --> _ai_ax_core_share
        _ai_ax_core_executer --> _ai_ax_share
        _ai_ax_core_executer_share --> _ai_ax_share
        _ai_ax_core_executer_tree --> _ai_ax_core_executer_tree_wire
        _ai_ax_core_executer_tree --> _ai_ax_core_share
        _ai_ax_core_executer_tree --> _ai_ax_share
        _ai_ax_core_executer_tree_wire --> _ai_ax_core_share
        _ai_ax_core_share --> _ai_ax_share
        _ai_ax_hono --> _ai_ax_hono_compiler
        _ai_ax_hono --> _ai_ax_hono_executer
        _ai_ax_hono --> _ai_ax_hono_share
        _ai_ax_hono --> _ai_ax_share
        _ai_ax_hono_compiler --> _ai_ax_hono_compiler_parse
        _ai_ax_hono_compiler --> _ai_ax_hono_compiler_plan
        _ai_ax_hono_compiler --> _ai_ax_hono_share
        _ai_ax_hono_compiler --> _ai_ax_share
        _ai_ax_hono_compiler_parse --> _ai_ax_hono_compiler_parse_path
        _ai_ax_hono_compiler_parse --> _ai_ax_hono_compiler_share
        _ai_ax_hono_compiler_parse --> _ai_ax_hono_share
        _ai_ax_hono_compiler_parse_path --> _ai_ax_hono_share
        _ai_ax_hono_compiler_plan --> _ai_ax_hono_compiler_plan_guard
        _ai_ax_hono_compiler_plan --> _ai_ax_hono_compiler_share
        _ai_ax_hono_compiler_plan --> _ai_ax_hono_share
        _ai_ax_hono_compiler_plan --> _ai_ax_share
        _ai_ax_hono_compiler_plan_guard --> _ai_ax_hono_share
        _ai_ax_hono_compiler_plan_guard --> _ai_ax_share
        _ai_ax_hono_executer --> _ai_ax_hono_executer_auth
        _ai_ax_hono_executer --> _ai_ax_hono_executer_relay
        _ai_ax_hono_executer --> _ai_ax_hono_executer_share
        _ai_ax_hono_executer --> _ai_ax_hono_share
        _ai_ax_hono_executer --> _ai_ax_share
        _ai_ax_hono_executer_auth --> _ai_ax_hono_share
        _ai_ax_hono_executer_auth --> _ai_ax_share
        _ai_ax_hono_executer_relay --> _ai_ax_hono_share
        _ai_ax_hono_executer_relay --> _ai_ax_share
        _ai_ax_server --> _ai_ax_server_drive
        _ai_ax_server --> _ai_ax_share
        _ai_ax_server_ai --> _ai_ax_server_ai_compiler
        _ai_ax_server_ai --> _ai_ax_server_ai_executer
        _ai_ax_server_ai --> _ai_ax_server_ai_share
        _ai_ax_server_ai --> _ai_ax_share
        _ai_ax_server_ai_compiler --> _ai_ax_server_ai_compiler_parse
        _ai_ax_server_ai_compiler --> _ai_ax_server_ai_compiler_plan
        _ai_ax_server_ai_compiler --> _ai_ax_server_ai_compiler_share
        _ai_ax_server_ai_compiler --> _ai_ax_server_ai_share
        _ai_ax_server_ai_compiler --> _ai_ax_share
        _ai_ax_server_ai_compiler_parse --> _ai_ax_server_ai_compiler_parse_check
        _ai_ax_server_ai_compiler_parse --> _ai_ax_server_ai_share
        _ai_ax_server_ai_compiler_plan --> _ai_ax_server_ai_compiler_plan_body
        _ai_ax_server_ai_compiler_plan --> _ai_ax_server_ai_share
        _ai_ax_server_ai_compiler_plan --> _ai_ax_share
        _ai_ax_server_ai_compiler_plan_body --> _ai_ax_server_ai_share
        _ai_ax_server_ai_executer --> _ai_ax_server_ai_executer_claude
        _ai_ax_server_ai_executer --> _ai_ax_server_ai_executer_sandbox
        _ai_ax_server_ai_executer --> _ai_ax_server_ai_share
        _ai_ax_server_ai_executer --> _ai_ax_share
        _ai_ax_server_ai_executer_claude --> _ai_ax_server_ai_executer_claude_sse
        _ai_ax_server_ai_executer_claude --> _ai_ax_server_ai_executer_share
        _ai_ax_server_ai_executer_claude --> _ai_ax_server_ai_share
        _ai_ax_server_ai_executer_sandbox --> _ai_ax_server_ai_executer_sandbox_wrap
        _ai_ax_server_ai_executer_sandbox --> _ai_ax_server_ai_share
        _ai_ax_server_ai_executer_sandbox_wrap --> _ai_ax_server_ai_share
        _ai_ax_server_db --> _ai_ax_server_db_compiler
        _ai_ax_server_db --> _ai_ax_server_db_executer
        _ai_ax_server_db --> _ai_ax_server_db_share
        _ai_ax_server_db --> _ai_ax_share
        _ai_ax_server_db_compiler --> _ai_ax_server_db_compiler_parse
        _ai_ax_server_db_compiler --> _ai_ax_server_db_compiler_plan
        _ai_ax_server_db_compiler --> _ai_ax_server_db_share
        _ai_ax_server_db_compiler --> _ai_ax_share
        _ai_ax_server_db_compiler_parse --> _ai_ax_server_db_compiler_parse_check
        _ai_ax_server_db_compiler_parse --> _ai_ax_server_db_compiler_share
        _ai_ax_server_db_compiler_parse --> _ai_ax_server_db_share
        _ai_ax_server_db_compiler_plan --> _ai_ax_server_db_compiler_plan_sync
        _ai_ax_server_db_compiler_plan --> _ai_ax_server_db_compiler_plan_write
        _ai_ax_server_db_compiler_plan --> _ai_ax_server_db_share
        _ai_ax_server_db_compiler_plan --> _ai_ax_share
        _ai_ax_server_db_compiler_plan_share --> _ai_ax_server_db_share
        _ai_ax_server_db_compiler_plan_share --> _ai_ax_share
        _ai_ax_server_db_compiler_plan_sync --> _ai_ax_server_db_compiler_plan_share
        _ai_ax_server_db_compiler_plan_sync --> _ai_ax_server_db_share
        _ai_ax_server_db_compiler_plan_sync --> _ai_ax_share
        _ai_ax_server_db_compiler_plan_write --> _ai_ax_server_db_compiler_plan_share
        _ai_ax_server_db_compiler_plan_write --> _ai_ax_server_db_compiler_plan_write_table
        _ai_ax_server_db_compiler_plan_write --> _ai_ax_server_db_compiler_share
        _ai_ax_server_db_compiler_plan_write --> _ai_ax_server_db_share
        _ai_ax_server_db_compiler_plan_write --> _ai_ax_share
        _ai_ax_server_db_compiler_plan_write_table --> _ai_ax_server_db_compiler_plan_share
        _ai_ax_server_db_compiler_plan_write_table --> _ai_ax_server_db_share
        _ai_ax_server_db_compiler_plan_write_table --> _ai_ax_share
        _ai_ax_server_db_compiler_share --> _ai_ax_server_db_share
        _ai_ax_server_db_executer --> _ai_ax_server_db_executer_share
        _ai_ax_server_db_executer --> _ai_ax_server_db_executer_sqlite
        _ai_ax_server_db_executer --> _ai_ax_server_db_executer_tree
        _ai_ax_server_db_executer --> _ai_ax_server_db_share
        _ai_ax_server_db_executer --> _ai_ax_share
        _ai_ax_server_db_executer_sqlite --> _ai_ax_server_db_executer_sqlite_guard
        _ai_ax_server_db_executer_sqlite --> _ai_ax_server_db_executer_sqlite_page
        _ai_ax_server_db_executer_sqlite --> _ai_ax_server_db_share
        _ai_ax_server_db_executer_sqlite_page --> _ai_ax_server_db_executer_sqlite_page_frame
        _ai_ax_server_db_executer_sqlite_page --> _ai_ax_server_db_executer_sqlite_page_store
        _ai_ax_server_db_executer_sqlite_page --> _ai_ax_server_db_share
        _ai_ax_server_db_executer_sqlite_page_frame --> _ai_ax_server_db_share
        _ai_ax_server_db_executer_sqlite_page_store --> _ai_ax_server_db_executer_sqlite_page_store_codec
        _ai_ax_server_db_executer_sqlite_page_store --> _ai_ax_server_db_share
        _ai_ax_server_db_executer_sqlite_page_store --> _ai_ax_share
        _ai_ax_server_db_executer_sqlite_page_store_codec --> _ai_ax_server_db_share
        _ai_ax_server_db_executer_tree --> _ai_ax_server_db_share
        _ai_ax_server_drive --> _ai_ax_server_drive_compiler
        _ai_ax_server_drive --> _ai_ax_server_drive_executer
        _ai_ax_server_drive --> _ai_ax_server_drive_share
        _ai_ax_server_drive --> _ai_ax_share
        _ai_ax_server_drive_compiler --> _ai_ax_server_drive_compiler_parse
        _ai_ax_server_drive_compiler --> _ai_ax_server_drive_compiler_plan
        _ai_ax_server_drive_compiler --> _ai_ax_server_drive_share
        _ai_ax_server_drive_compiler --> _ai_ax_share
        _ai_ax_server_drive_compiler_parse --> _ai_ax_server_drive_compiler_parse_check
        _ai_ax_server_drive_compiler_parse --> _ai_ax_server_drive_share
        _ai_ax_server_drive_compiler_parse_check --> _ai_ax_server_drive_share
        _ai_ax_server_drive_compiler_plan --> _ai_ax_server_drive_compiler_plan_name
        _ai_ax_server_drive_compiler_plan --> _ai_ax_server_drive_share
        _ai_ax_server_drive_compiler_plan --> _ai_ax_share
        _ai_ax_server_drive_compiler_plan_name --> _ai_ax_server_drive_share
        _ai_ax_server_drive_compiler_plan_name --> _ai_ax_share
        _ai_ax_server_drive_executer --> _ai_ax_server_drive_executer_tree
        _ai_ax_server_drive_executer --> _ai_ax_server_drive_share
        _ai_ax_server_drive_executer --> _ai_ax_share
        _ai_ax_server_drive_executer_tree --> _ai_ax_server_drive_executer_tree_entry
        _ai_ax_server_drive_executer_tree --> _ai_ax_server_drive_share
        _ai_ax_server_drive_executer_tree --> _ai_ax_share
        _ai_ax_server_drive_executer_tree_entry --> _ai_ax_server_drive_share
        _ai_ax_server_drive_executer_tree_entry --> _ai_ax_share
        _ai_ax_server_drive_share --> _ai_ax_share
        _ai_ax_test --> _ai_ax_share
        _ai_ax_test --> _ai_ax_test_ai
        _ai_ax_test --> _ai_ax_test_db
        _ai_ax_test --> _ai_ax_test_ui
        _ai_ax_test_ai --> _ai_ax_test_ai_compiler
        _ai_ax_test_ai --> _ai_ax_test_ai_executer
        _ai_ax_test_ai --> _ai_ax_test_ai_share
        _ai_ax_test_ai_compiler --> _ai_ax_test_ai_compiler_parse
        _ai_ax_test_ai_compiler --> _ai_ax_test_ai_compiler_plan
        _ai_ax_test_ai_compiler --> _ai_ax_test_ai_compiler_share
        _ai_ax_test_ai_compiler --> _ai_ax_test_ai_share
        _ai_ax_test_ai_compiler_parse --> _ai_ax_test_ai_compiler_parse_procedural_tmp
        _ai_ax_test_ai_compiler_parse --> _ai_ax_test_ai_compiler_parse_tmp
        _ai_ax_test_ai_compiler_parse --> _ai_ax_test_ai_compiler_share
        _ai_ax_test_ai_compiler_plan --> _ai_ax_test_ai_compiler_plan_procedural_tmp
        _ai_ax_test_ai_compiler_plan --> _ai_ax_test_ai_compiler_plan_tmp
        _ai_ax_test_ai_compiler_plan --> _ai_ax_test_ai_compiler_share
        _ai_ax_test_ai_executer --> _ai_ax_test_ai_executer_share
        _ai_ax_test_ai_executer --> _ai_ax_test_ai_executer_tmp
        _ai_ax_test_ai_executer --> _ai_ax_test_ai_share
        _ai_ax_test_ai_executer_tmp --> _ai_ax_test_ai_executer_share
        _ai_ax_test_ai_executer_tmp --> _ai_ax_test_ai_executer_tmp_procedural_tmp
        _ai_ax_test_ai_executer_tmp --> _ai_ax_test_ai_executer_tmp_tmp
        _ai_ax_test_db --> _ai_ax_test_db_compiler
        _ai_ax_test_db --> _ai_ax_test_db_executer
        _ai_ax_test_db --> _ai_ax_test_db_share
        _ai_ax_test_db_compiler --> _ai_ax_test_db_compiler_parse
        _ai_ax_test_db_compiler --> _ai_ax_test_db_compiler_plan
        _ai_ax_test_db_compiler --> _ai_ax_test_db_compiler_share
        _ai_ax_test_db_compiler --> _ai_ax_test_db_share
        _ai_ax_test_db_compiler_parse --> _ai_ax_test_db_compiler_parse_procedural_tmp
        _ai_ax_test_db_compiler_parse --> _ai_ax_test_db_compiler_parse_tmp
        _ai_ax_test_db_compiler_parse --> _ai_ax_test_db_compiler_share
        _ai_ax_test_db_compiler_plan --> _ai_ax_test_db_compiler_plan_procedural_tmp
        _ai_ax_test_db_compiler_plan --> _ai_ax_test_db_compiler_plan_tmp
        _ai_ax_test_db_compiler_plan --> _ai_ax_test_db_compiler_share
        _ai_ax_test_db_executer --> _ai_ax_test_db_executer_share
        _ai_ax_test_db_executer --> _ai_ax_test_db_executer_tmp
        _ai_ax_test_db_executer --> _ai_ax_test_db_share
        _ai_ax_test_db_executer_tmp --> _ai_ax_test_db_executer_share
        _ai_ax_test_db_executer_tmp --> _ai_ax_test_db_executer_tmp_procedural_tmp
        _ai_ax_test_db_executer_tmp --> _ai_ax_test_db_executer_tmp_tmp
        _ai_ax_test_ui --> _ai_ax_test_ui_compiler
        _ai_ax_test_ui --> _ai_ax_test_ui_executer
        _ai_ax_test_ui --> _ai_ax_test_ui_share
        _ai_ax_test_ui_compiler --> _ai_ax_test_ui_compiler_parse
        _ai_ax_test_ui_compiler --> _ai_ax_test_ui_compiler_plan
        _ai_ax_test_ui_compiler --> _ai_ax_test_ui_compiler_share
        _ai_ax_test_ui_compiler --> _ai_ax_test_ui_share
        _ai_ax_test_ui_compiler_parse --> _ai_ax_test_ui_compiler_parse_procedural_tmp
        _ai_ax_test_ui_compiler_parse --> _ai_ax_test_ui_compiler_parse_tmp
        _ai_ax_test_ui_compiler_parse --> _ai_ax_test_ui_compiler_share
        _ai_ax_test_ui_compiler_plan --> _ai_ax_test_ui_compiler_plan_procedural_tmp
        _ai_ax_test_ui_compiler_plan --> _ai_ax_test_ui_compiler_plan_tmp
        _ai_ax_test_ui_compiler_plan --> _ai_ax_test_ui_compiler_share
        _ai_ax_test_ui_executer --> _ai_ax_test_ui_executer_share
        _ai_ax_test_ui_executer --> _ai_ax_test_ui_executer_tmp
        _ai_ax_test_ui_executer --> _ai_ax_test_ui_share
        _ai_ax_test_ui_executer_tmp --> _ai_ax_test_ui_executer_share
        _ai_ax_test_ui_executer_tmp --> _ai_ax_test_ui_executer_tmp_procedural_tmp
        _ai_ax_test_ui_executer_tmp --> _ai_ax_test_ui_executer_tmp_tmp
        ai_ax --> _ai_ax_client
        ai_ax --> _ai_ax_client_db
        ai_ax --> _ai_ax_client_ui
        ai_ax --> _ai_ax_core_compiler
        ai_ax --> _ai_ax_core_executer
        ai_ax --> _ai_ax_core_share
        ai_ax --> _ai_ax_hono
        ai_ax --> _ai_ax_server
        ai_ax --> _ai_ax_server_ai
        ai_ax --> _ai_ax_server_db
        ai_ax --> _ai_ax_share
        ai_ax --> _ai_ax_test_ai
        ai_ax --> _ai_ax_test_db
        ai_ax --> _ai_ax_test_ui
```
