# Skillex: website

Skillex is a place to trade lessons. You teach someone what you know, and they teach you what they know. No money is involved.

This is the website. The server is in the private repository `skillex-backend`.

**On this page:** [Features](#features) · [Start it on your computer](#start-it-on-your-computer) · [Where every key goes](#where-every-key-goes) · [Database setup](#database-setup) · [Schema](#database-schema) · [Put it online](#put-it-online-with-vercel) · [Licence](#how-to-license-skillex)

## Features

- An opening where the logo locks together as SkillXchange, and the same logo while pages load
- A start page with two halves you can drag, where the words stretch to fill their side
- Trades drawn as two pieces that lock together when both people agree
- Find people as cards you swipe, a list or a map, with filters for skill, area and distance
- Live private chat and skill rooms, with typing signs and unread counts
- Voice and video calls in the browser
- Posts with pictures and videos, likes and comments
- Lessons that remember where you stopped, and an alumni map
- Profiles with reviews, a verified badge and live notifications
- Admin pages for members, reports and documents
- Light and dark colours, phone and computer layouts, keyboard use and reduced motion
- 0 known vulnerabilities in `npm audit` on 1 January 2027

## How it works

```mermaid
flowchart LR
    U[You in the browser] --> W[Skillex website on Vercel]
    W -->|email or Google sign-in| A[Firebase Authentication]
    W <-->|requests and live messages| B[Skillex backend on Render]
    W -->|map pictures| O[OpenStreetMap]
    B --> D[(Cloud Firestore)]
    B --> S[(Firebase Storage)]
    U <-->|calls| P[The other person's browser]
```

From joining to a finished trade:

```mermaid
sequenceDiagram
    actor Y as You
    participant W as Website
    participant B as Backend
    actor T as The other person
    Y->>W: Choose what you teach and want to learn
    W->>B: Make the account
    B-->>W: People who fit, best first
    Y->>B: Offer a trade
    B-->>T: Live notification
    T->>B: Accept
    B-->>Y: The pieces lock, and chat opens
    Y->>T: Chat, call and learn
    Y->>B: Finish and review
    T->>B: Finish and review
```

## Libraries

| Library | What it does here |
| --- | --- |
| react, react-dom, react-router-dom | The website and its pages |
| vite, @vitejs/plugin-react | Runs and builds the website |
| framer-motion | Animations and dragging |
| firebase | Email and Google sign-in |
| socket.io-client | Live chat, notifications and calls |
| leaflet, react-leaflet | Maps |
| react-icons | Icons |
| @fontsource-variable/anybody, instrument-sans | Fonts |

They are all in `package.json`, so `npm install` gets them. There is no `requirements.txt`, because that file is for Python.

## Start it on your computer

You need [Node.js](https://nodejs.org) 22 and a Firebase project.

1. Start the backend first. Its README has the steps.
2. Get this project:

   ```bash
   git clone https://github.com/malharshah04/skillex-web.git
   cd skillex-web
   npm install
   ```

3. Copy `.env.example` to a new file called `.env` in the same folder. On Windows use `copy .env.example .env`, and on macOS or Linux use `cp .env.example .env`.
4. Fill in `.env` from the table below.
5. Start it:

   ```bash
   npm run dev
   ```

Open http://localhost:3000.

## Where every key goes

### Website keys

**On your computer**, these go in `skillex-web/.env`. **Online**, they go in Vercel > your project > **Settings > Environment Variables**.

| Name | Needed | Where to get it |
| --- | --- | --- |
| `REACT_APP_API_URL` | Yes | `http://localhost:5000` on your computer. Online, the backend's address from the top of its Render page |
| `REACT_APP_FIREBASE_API_KEY` | Yes | `apiKey` in Firebase |
| `REACT_APP_FIREBASE_AUTH_DOMAIN` | For your own Firebase project | `authDomain` |
| `REACT_APP_FIREBASE_PROJECT_ID` | For your own Firebase project | `projectId` |
| `REACT_APP_FIREBASE_APP_ID` | For your own Firebase project | `appId` |

**Where Firebase shows them:** Firebase console > the gear > Project settings > **General** > **Your apps**. If there is no app yet, choose the `</>` button, name it and register it. The values are inside `firebaseConfig`.

After a change, restart `npm run dev`, or choose Redeploy on Vercel. These values can be seen by anyone who opens the website, and Firebase expects that. Secret keys never go here.

### Server keys

These go in `skillex-backend/.env` on your computer, and in Render > your service > **Environment** online. **Never put them in this project.**

| Name | Where to get it |
| --- | --- |
| `JWT_SECRET` | Make a long random text yourself |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Firebase console > Project settings > **Service accounts** > Generate new private key. They are in the file that downloads |
| `FIREBASE_STORAGE_BUCKET` | Firebase console > Storage, the name after `gs://` |
| `ADMIN_EMAILS`, `ADMIN_PASSWORD` | Your choice. They open the admin pages through the normal sign-in page |
| `CORS_ORIGINS` | This website's address. Optional |

## Database setup

### Set up Firebase

The web app and the backend must use the **same** Firebase project.

1. Open the [Firebase console](https://console.firebase.google.com) and choose Create a project.
2. **Sign-in:** Authentication > Sign-in method. Turn on **Email/Password** and **Google**.
3. **Database:** Firestore Database > Create database. Start in production mode and pick a place near you, such as `asia-south1` (Mumbai).
4. **Files:** Storage > Get started. Firebase asks for the Blaze plan here. It needs a card, but small use stays within the free amount.
5. **Website address:** Authentication > Settings > **Authorized domains** > Add domain. Add your Vercel address without `https://`. Google sign-in doesn't work online without this.
6. **Rules:** in Firestore Database > **Rules**, paste this and choose Publish:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if false;
       }
     }
   }
   ```

7. In Storage > **Rules**, paste this and choose Publish:

   ```
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /{file=**} {
         allow read, write: if false;
       }
     }
   }
   ```

The rules close the database to everyone except the backend, which uses its own key. You don't create tables. Each collection appears when the first record is saved.

### Add lessons and alumni

These two come from you, not from the website.

**Lessons:** open Firebase console > Storage > Files. Make a folder called `skill` and upload videos named `Skill_number.mp4`, such as `Python_1.mp4`, `Python_2.mp4` and `Video Editing_1.mp4`. The part before the number becomes the lesson's title.

**Alumni:** open Firebase console > Firestore Database > Data > Start collection. Type `alumni`, choose Auto-ID, and add these fields:

| Field | Type | Example |
| --- | --- | --- |
| `name` | string | Neel Rao |
| `college` | string | Mumbai University |
| `email` | string | neel@example.com |
| `phone` | string | +91 90000 00000 |
| `latitude` | number | 19.0760 |
| `longitude` | number | 72.8777 |

## Database schema

```mermaid
erDiagram
    USER ||--o{ POST : writes
    USER ||--o{ NOTIFICATION : gets
    USER }o--o{ TRADE : "takes part in"
    USER }o--o{ CONVERSATION : "talks in"
    USER ||--o{ MESSAGE : sends
    USER ||--o{ ROOM_MESSAGE : sends
    USER {
        string userId
        string name
        string email
        string role
        array skills
        array wantsToLearn
        array interests
        array hobbies
        string bio
        string area
        map location
        array followers
        array following
        array followRequestsSent
        array followRequestsReceived
        number ratingSum
        number ratingCount
        number tradesDone
        boolean isVerified
        boolean isBlocked
        number report
    }
    TRADE {
        string from
        string to
        array participants
        string give
        string get
        string note
        string when
        string status
        map finished
        map reviews
        string createdAt
        string updatedAt
    }
    POST {
        string email
        array filePath
        string description
        string hashtags
        array likes
        array comments
        date timestamp
    }
    NOTIFICATION {
        string kind
        string message
        string link
        boolean read
        string at
    }
    CONVERSATION {
        array people
        map last
        map unread
    }
    MESSAGE {
        string senderId
        string recipientId
        string text
        string timestamp
    }
    ROOM_MESSAGE {
        string senderId
        string senderName
        string text
        date timestamp
    }
```

| Firestore path | Holds | Who creates it |
| --- | --- | --- |
| `Skillex/userslogin/users/(user id)` | Members | The backend, when someone joins |
| `Skillex/userslogin/users/(user id)/notifications` | A member's notifications | The backend |
| `Skillex/post/(email)/(post id)` | Posts with their likes and comments | The backend |
| `trades` | Trades and their reviews | The backend |
| `conversations` | Last message and unread counts of each chat | The backend |
| `messages` | Private messages | The backend |
| `globalmessage/(skill)/messages` | Room messages | The backend |
| `alumni` | People on the alumni map | **You** |

| Storage folder | Holds | Who adds it |
| --- | --- | --- |
| `skill/` | Lesson videos, named like `Python_1.mp4` | **You** |
| `user_images/` | Profile photos | The backend |
| `user_posts/` | Pictures and videos in posts | The backend |
| `user_documents/` | PDFs waiting for a check, deleted afterwards | The backend |

Older accounts can have `latitude` and `longitude` instead of `location`. Both work. The website never opens the database itself. It always asks the backend.

## Put it online with Vercel

1. Put the backend online first, so that you have its address.
2. Open [Vercel](https://vercel.com/new) and import this repository. `vercel.json` already holds the build settings, so change nothing there.
3. Under **Environment Variables**, add the [website keys](#website-keys).
4. Deploy, and add the new address to Firebase as in step 5 of the [database setup](#database-setup).

Vercel deploys again after each push to `main`.

## Pages

| Address | Page |
| --- | --- |
| `/`, `/features`, `/about` | Public pages |
| `/signup`, `/login` | Join and sign in |
| `/user` | Home with your best match and the feed |
| `/matching` | Find people |
| `/trades` | Offers, running trades and reviews |
| `/chatrooms` | Chats, rooms and calls |
| `/courses`, `/createpost`, `/alumni`, `/profile` | Lessons, your posts, alumni and profile |
| `/admin`, `/managereport`, `/verified` | Admins only |

## Project structure

```
index.html        The page that loads the app
public/           Icon
src/App.jsx       Page addresses
src/styles.css    Colours, type and layout
src/lib/          Backend requests, sign-in and live connection
src/ui/           Shared pieces, such as the trade pieces, menus, calls and maps
src/pages/        One file for each page
.env.example      Settings to copy to .env
vercel.json       Build settings for Vercel
```

## Good to know

- A free Render server sleeps when nobody uses it. The website shows a note while it wakes up.
- Calls connect the two browsers directly. Some office and mobile networks block that, and a TURN server would be needed there.

## How to license Skillex

You don't have to apply for anything to put this website online or to own its code. Copyright starts by itself when the work is made. There are three separate things you can do, and only the first takes two minutes.

If classmates wrote part of the code, agree on this with them first. This is a guide, not legal advice. Fees were checked on 1 January 2027.

### 1. Say what others may do with the code (free)

| Choice | What it means | File to add |
| --- | --- | --- |
| All rights reserved | People can read the code but may not reuse it | None. This is the default when there is no `LICENSE` file |
| MIT | Anyone may use it, also in paid products, if they keep your name | `LICENSE` |
| GPL-3.0 | Anyone may use it, but versions they share must be open too | `LICENSE` |

To add one:

1. Open the repository on GitHub and choose **Add file > Create new file**.
2. Type `LICENSE` as the name, in the main folder next to `README.md`.
3. Choose **Choose a license template** and pick one, such as MIT.
4. Fill in the year and your full name, then choose **Review and submit** and **Commit changes**.

GitHub explains it [here](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/adding-a-license-to-a-repository). Once someone has a copy under MIT or GPL, you can't take that permission back for that copy.

### 2. Register the copyright in India (optional, Rs 500)

Registration isn't required. It gives you a certificate that helps prove that the code is yours.

1. Make one PDF, under 10 MB, with the first 10 and last 10 pages of the source code. If the code is under 20 pages, include all of it. Nothing may be blacked out, so make sure that no key or password is in it.
2. Open the Copyright Office's [e-filing page](https://ipindia.gov.in/manual-blocks/e-filing-services), choose New User Registration and sign in.
3. Fill in **Form XIV** with your own details as the author and applicant.
4. In the Statement of Particulars, choose software or computer programme as the kind of work, and give the title **Skillex** and the language **JavaScript**.
5. Fill in the Statement of Further Particulars, then upload your signature and the PDF.
6. Pay the fee. It is [Rs 500 for a literary work](https://ipindia.gov.in/forms-official-fees), and software counts as one. The office's table doesn't list software by name, so check the amount on the payment page. A logo is a separate application and costs Rs 2,000 when it is used for a product or service.
7. Write down the **diary number**. There is a 30-day wait in which others can object, and then an examiner looks at it. The office says it normally takes 2 to 3 months.

The office's own guide is [here](https://ipindia.gov.in/filing-process-step-by-steps), and its helpline is 1800-110-989.

### 3. Protect the name as a trademark (optional, Rs 4,500)

This protects the name "Skillex" and the logo, not the code. It only makes sense if you plan to run it as a real service.

1. Search for the name on [IP India](https://ipindia.gov.in) first. If someone already has it for a similar service, choose another name.
2. File **Form TM-A** online. Likely classes are 41 (education) and 42 (software as a service), and each class is charged separately.
3. Pay [Rs 4,500 for each class](https://ipindia.gov.in/pages/trade-marks/learn/forms-and-official-fees) as a person, startup or small business, or Rs 9,000 as a larger company.

## Credits

**Designed and built by [Malhar Shah](https://github.com/malharshah04).**

---

<p align="center">Made with love ❤️ by <a href="https://github.com/malharshah04">Malhar Shah</a></p>
