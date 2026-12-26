# Practice — Angular Sign-In with MSAL: MsalGuard, MsalInterceptor, Expiry — Build with AI: Concepts

- [ ] Predict first, then run the prompt: "Predict first: you are signed out and click Add book, which uses MsalGuard. Then you sign in, but your access token expires before POST /api/books. 1) What does the guard do? 2) How does MsalInterceptor get a fresh token? 3) If the API replies 403, should the app retry sign-in? Explain step by step."
- [ ] Compare generated code with practice/ (environment, auth.config, app.config, routes, header, books.service, token.service)
- [ ] Verify: Bearer header only on /api/books; guard redirect signed out; 401 sign-in once; 403 access denied, no loop; empty list 200 []
