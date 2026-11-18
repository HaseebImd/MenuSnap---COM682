# Module 07: frontend and Azure integration

Status: Not started

## Goal and dependencies

Make the locally running frontend work with the real Azure backend. Requires Module 06.

## Work

- Implement the Azure adapter using the contract and actual workflow URL mappings.
- Provide explicit configuration and clear separation between mock and Azure modes. Never silently fall back to sample data after an Azure failure.
- Wire gallery, detail, upload, metadata editing and deletion to real requests.
- Add client-side request cancellation or stale-response protection for changing restaurant/filter contexts where relevant.
- Ensure loading and failure states reflect real operations. Reconcile successful writes with the authoritative API response.
- Handle server validation, throttling, offline conditions and timeouts without duplicate write effects.
- Check browser access policies using the local frontend, not only Postman.
- Verify any identity tokens and ownership checks required by the agreed architecture; otherwise keep prototype limitations visible and avoid presenting demo roles as security.
- Remove temporary debugging output that could expose signed URLs or sensitive payloads.

## Completion checks

- From the UI, upload a real image, view it, edit it and delete it.
- Reload after each successful write and verify persisted state.
- Verify both metadata and blob outcomes for deletion.
- Simulate an unavailable endpoint and verify visible errors without mock fallback.
- Search, filters, photo details and restaurant context still behave correctly with live records.
- Upload/edit/delete remain usable on mobile and keyboard.
- Signed callback URLs are treated as sensitive configuration, with their browser exposure documented accurately.

## Boundary

Keep the frontend local until deployment is explicitly requested. Final submission packaging belongs to Module 08.

## Progress notes

- Changed paths: Pending.
- Validation and results: Pending.
- Open issues: Depends on the actual Azure backend and agreed security scope.
- Next module: 08, verification and delivery.
