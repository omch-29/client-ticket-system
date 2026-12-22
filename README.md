# 13202 Seat Names (MongoDB Atlas)

`/` read only page. `/admin` edit page (password). Data is stored in MongoDB Atlas.

## 1. MongoDB Atlas (free)
1. cloud.mongodb.com > create a free M0 cluster.
2. Database Access > Add user > username + password (letters and digits only is easiest).
3. Network Access > Add IP Address > Allow access from anywhere (0.0.0.0/0). Needed for Vercel.
4. Clusters > Connect > Drivers > copy the URL. Replace <password> with your password.
   Looks like: mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority

## 2. Run locally
Copy `.env.example` to a new file named `.env` (same folder as package.json) and fill in your values:

    MONGODB_URI=your-atlas-url
    ADMIN_PASSWORD=yourpass

Then:

    npm install
    npm start

Open http://localhost:3000 and http://localhost:3000/admin
(.env is only for running locally. On Vercel, enter the same two values under Environment Variables.)

## 3. Deploy on Vercel
Push this folder's contents to GitHub (package.json at top level), Vercel > Add New > Project > import.
Root Directory: empty. Build command: none.
Environment Variables: MONGODB_URI, ADMIN_PASSWORD (optional DB_NAME, default seatnames). Deploy.
(Render also works: Build `npm install`, Start `npm start`, same env vars.)
