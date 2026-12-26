# Practice — Angular Signals & httpResource (Angular 2)

- [ ] Predict first: empty list (200 with []) vs failed request — what shows, which gets Retry, why empty is not 404
- [ ] Run Angular2-P0, compare with the list compartments in the video
- [ ] Build the list with Angular2-P2; verify loading / error + Retry / No books yet (no Retry) / list / No books match your search
- [ ] Block the API in DevTools Network and confirm the error branch; return [] and confirm the empty branch
- [ ] Add the detail view (Angular2-P3): no request while selectedId is null, Book not found with no Retry on 404, other errors keep Retry
- [ ] Change selectedId quickly and confirm the stale request is cancelled in Network
- [ ] Add a book (Angular2-P4): POST CreateBookDto, reload on success, addError without clearing the list on failure
- [ ] Audit: signals read with (), immutable updates, no effect deriving state, value() never read before error()
- [ ] Compare your code with practice/book-list.ts and practice/book-detail.ts
