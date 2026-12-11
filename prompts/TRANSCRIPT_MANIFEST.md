# AI Session Transcript Manifest (`prompts/`)

This directory preserves the original, unedited Antigravity JSONL conversation exports for all AI sessions used during the development, auditing, and verification of **EventBox**.

---

## Exported Transcript Files

| Session ID | Role / Description | Original Source Path | Exported Filename | Records (JSONL Lines) | File Size (Bytes) | SHA-256 | Time Span (UTC) | Completeness Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `4b7cacea-5f17-40c2-8311-9fd1c5d448b8` | Main coordinator session (compact snapshot taken prior to commit `b396a99`) | `C:\Users\ayush\.gemini\antigravity\brain\4b7cacea-5f17-40c2-8311-9fd1c5d448b8\.system_generated\logs\transcript.jsonl` | [antigravity-session-transcript.jsonl](./antigravity-session-transcript.jsonl) | `651` (`step_index` `0..650`) | `829,104` | `5e21efb2fa24d0072025bbd90a23b7a1153f2367e0914243809c0bd1349ee0f5` | `2026-12-10T16:19:47Z` – `2026-12-11T06:48:34Z` | **Partial / Compact Snapshot** (preserved untouched; uses compact log with `truncated_fields` and stops at step `650`) |
| `4b7cacea-5f17-40c2-8311-9fd1c5d448b8` | Main coordinator session (full untruncated log, post-session final export) | `C:\Users\ayush\.gemini\antigravity\brain\4b7cacea-5f17-40c2-8311-9fd1c5d448b8\.system_generated\logs\transcript_full.jsonl` | [session-4b7cacea-main-full.jsonl](./session-4b7cacea-main-full.jsonl) | `676` (`step_index` `0..675`) | `1,208,827` | `31ac2ee6337ccc7ec0fda3c0f1734c16795f5b1f0045a610552d29d141107d5b` | `2026-12-10T16:19:47Z` – `2026-12-11T06:56:54Z` | **Complete** (main session confirmed `RUN_STATE_IDLE` at `2026-12-11T06:57:09Z`; final `PLANNER_RESPONSE` at step `675` `DONE`) |
| `ada082e7-eea9-4149-a7a3-2b35e5ff0966` | Browser verification subagent (`UI Verification Tester`, full untruncated log) | `C:\Users\ayush\.gemini\antigravity\brain\ada082e7-eea9-4149-a7a3-2b35e5ff0966\.system_generated\logs\transcript_full.jsonl` | [session-ada082e7-browser-subagent-full.jsonl](./session-ada082e7-browser-subagent-full.jsonl) | `25` (`step_index` `0..24`) | `68,983` | `59b1f2c71990a84aaf58df3f6a9dac06de01d1f48fdb4a262db737bb3b2939c6` | `2026-12-10T16:33:46Z` – `2026-12-10T16:51:45Z` | **Complete** (subagent session confirmed `RUN_STATE_IDLE` at `2026-12-10T16:51:51Z`; ended at step `24`) |
| `9a0bf262-5a69-4651-93e8-551047306c26` | Packaging, GitHub pre-upload audit, README update, push, bundle & compliance audit session (full untruncated log) | `C:\Users\ayush\.gemini\antigravity\brain\9a0bf262-5a69-4651-93e8-551047306c26\.system_generated\logs\transcript_full.jsonl` | [session-9a0bf262-packaging-and-audit-full.jsonl](./session-9a0bf262-packaging-and-audit-full.jsonl) | `230` (`step_index` `0..229`) | `549,256` | `227ce22c5b87e404f8a1e8938611f820accb3c22b4923954d0c5308b6780d5c7` | `2026-12-11T07:19:50Z` – `2026-12-11T09:25:08Z` | **Complete** (session closed; final `PLANNER_RESPONSE` at step `229` `DONE`; file hash and size verified static) |
| `7499d282-4d54-4181-a034-292d00764d9c` | GitHub repository browser verification subagent spawned by `9a0bf262` (full untruncated log) | `C:\Users\ayush\.gemini\antigravity\brain\7499d282-4d54-4181-a034-292d00764d9c\.system_generated\logs\transcript_full.jsonl` | [session-7499d282-github-verifier-subagent-full.jsonl](./session-7499d282-github-verifier-subagent-full.jsonl) | `17` (`step_index` `0..16`) | `94,536` | `95e3b65ec6c578bda8d53da8bfa94ac8b534a3c95dffe2e06193c9f195a3df0d` | `2026-12-11T07:46:55Z` – `2026-12-11T07:47:49Z` | **Complete** (subagent session completed; final `PLANNER_RESPONSE` at step `16` `DONE`; file hash and size verified static) |

---

## Integrity, Unrelated Sessions & Redactions

- **JSONL Validation:** All lines in all five files parsed cleanly as valid JSON (`651/651`, `676/676`, `25/25`, `230/230`, and `17/17` respectively) with contiguous `step_index` sequences (`0..650`, `0..675`, `0..24`, `0..229`, and `0..16`).
- **Byte-for-Byte Verification:** `session-4b7cacea-main-full.jsonl`, `session-ada082e7-browser-subagent-full.jsonl`, `session-9a0bf262-packaging-and-audit-full.jsonl`, and `session-7499d282-github-verifier-subagent-full.jsonl` matched their original Antigravity `transcript_full.jsonl` source files identically (`SHA-256`, byte size, and exact byte comparison `True`).
- **Compact Snapshot Preservation:** `antigravity-session-transcript.jsonl` (`651` lines, `829,104` bytes, `SHA-256: 5e21efb2fa24d0072025bbd90a23b7a1153f2367e0914243809c0bd1349ee0f5`) was preserved untouched from prior to commit `b396a99`.
- **Unrelated Sessions:** None included. A prior scan of the other local Antigravity brain directories recorded zero unrelated sessions referencing `d:\event`, `EventBox`, `Event Ticket Booking`, or `Incubyte`.
- **Redactions:** **None performed.** Regex secret scanning across all five transcripts recorded zero API keys, private keys, or external credentials; only development/test JWT strings, placeholder `Bearer` strings, `@example.com` demo credentials, and the public Git author email appear in the logs.

---

## Limitations & Packaging Notes

- **Compact Snapshot Truncation:** `antigravity-session-transcript.jsonl` is an earlier compact export (ending at `step_index` `650` and containing `truncated_fields`) preserved for historical continuity alongside commit `b396a99`; `session-4b7cacea-main-full.jsonl` is the authoritative complete untruncated record (`step_index` `0..675`) of the main development session.
- **Final Transcript Inclusion & Verification Session:** After `9a0bf262-5a69-4651-93e8-551047306c26` closed, its full transcript (`session-9a0bf262-packaging-and-audit-full.jsonl`) and its browser verification subagent's full transcript (`session-7499d282-github-verifier-subagent-full.jsonl`) were added, verified, committed, pushed, and bundled in a final compliance session (`a0ec9512-5581-4c80-875c-34b995de7b62`), which cannot include its own live log while still running so the exported files remain closed and immutable.
