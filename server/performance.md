No worries, let me explain it like a story.

The problem in plain terms

Imagine your login checks like this:

Look up the email in the database.
If email doesn't exist → say "wrong email or password" immediately.
If email exists → check the password (this check is slow on purpose, takes like 200 milliseconds) → say "wrong email or password" either way.

Both cases show the same message. But a hacker isn't reading the message — they're using a stopwatch.

Fake email → server replies in 5 milliseconds (fast, because it didn't even bother checking a password).
Real email, wrong password → server replies in 205 milliseconds (slow, because it actually did the password check).

So even though the message is identical, the time it takes to reply is different. A hacker can write a script that tries thousands of emails and just measures "was this fast or slow?" — fast means "not a real account," slow means "yep, that's a real registered email." That's how they build a list of everyone's email on your platform, without ever seeing an error that says so directly.

Why does the password check take longer in the first place?

Because we intentionally use bcrypt, which is built to be slow — that's what makes it hard for hackers to crack stolen passwords. That slowness is good... except here it accidentally becomes a clue.

The fix — the "dummy hash"

The fix is: even when the email doesn't exist, still make the server do that same slow password check — just against a fake, made-up password hash instead of a real user's. It'll obviously say "wrong password" (since there's no real password to match), but it takes the same 200 milliseconds either way.

Now both cases — fake email, and real email with wrong password — take the same amount of time. The hacker's stopwatch trick stops working, because there's no more timing difference to measure.