# Practice — JWT Dissection: Claims, Decode vs Verify (Security 2)

- [ ] Predict first, then run the on-screen prompt: Predict first: an EXAMPLE token for GET /api/books has scp books.read, aud api://library, and exp in the past. 1) Can anyone decode and read those claims? 2) Will the API accept it: 200 or 401, and why? 3) If I edit scp to books.write, what breaks? Explain decode versus verify.
- [ ] Decode a development token locally; list iss, aud, exp, scp or roles
- [ ] Confirm aud names your API and note the token lifetime
- [ ] Compare generated code with practice/ (canonical contract)
- [ ] Verify outcomes: valid + books.read gives 200; expired/tampered/wrong aud gives 401; valid without scope gives 403
- [ ] Never paste a real token into a website or AI chat
