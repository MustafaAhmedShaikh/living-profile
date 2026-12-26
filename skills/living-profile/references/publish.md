# Publishing

GitHub shows a profile page from a public repository with the same name as the username. Only the contents of `WORK/site` go there: `README.md` and `assets/`. Never publish `character/raw`, photos, `preview.html` or `shots`.

## 1. Look first

```
gh auth status
gh repo view USER/USER --json visibility,defaultBranchRef
```

Check that the signed-in account is the user's. If it isn't, stop and ask.

## 2. Put the files in place

**The repository exists:**

1. Clone it next to `WORK/site`, in its own folder.
2. Copy its current `README.md` to `WORK/backup/README.md` and tell the user where it is. Git history keeps the old page too.
3. Look for things worth keeping, such as workflow files that update the README. A workflow that rewrites `README.md` will overwrite the new page, so ask the user about it.
4. Copy in the new `README.md` and `assets/`. Leave their other files alone. If they already have an `assets` folder, only add files, and stop if a name clashes.
5. If the repository is private, ask before making it public.

**It doesn't exist:** create a folder with the contents of `WORK/site`, run `git init -b main`, commit, then:

```
gh repo create USER/USER --public --source . --push
```

**Keep their email private.** Commit with GitHub's no-reply address:

```
gh api user --jq '"\(.id)+\(.login)@users.noreply.github.com"'
git -c user.name="NAME" -c user.email="THAT ADDRESS" commit -m "Add animated profile page"
```

Push normally. Never force a push.

**No GitHub CLI:** the user can create a public repository named after their username at https://github.com/new, choose **Add file > Upload files**, and drag in the contents of `WORK/site`.

## 3. Check the live page

Open `https://github.com/USER` signed out if you can, on a wide and a narrow window. Check that every picture loads, there are no gaps in the line, the main scene moves, clicking it jumps down the page, and each button opens the right page. Switch between dark and light mode too. GitHub can show an old copy for about five minutes.

Then tell the user the page is live and what they can only change themselves: the photo, bio and pinned repositories in GitHub's side column.

## Undo

Put `WORK/backup/README.md` back as `README.md`, or use `git revert`.
