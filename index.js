import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import admin from "firebase-admin";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import fs from "fs";
import bcrypt from "bcryptjs";
import cron from "node-cron";
import haversine from "haversine-distance";
import fileUpload from "express-fileupload";
import multer from "multer";



// Function to update all documents in the "users" subcollection
const updateAllUsers = async () => {
  try {
    console.log("Running scheduled task to update all users...");

    // Reference to the "users" subcollection
    const usersRef = db.collection("Skillex").doc("userslogin").collection("users");

    // Fetch all documents in the "users" subcollection
    const snapshot = await usersRef.get();

    if (snapshot.empty) {
      console.log("No users found in the subcollection.");
      return;
    }

    // Iterate through each document and update it
    snapshot.forEach(async (doc) => {
      const docRef = usersRef.doc(doc.id); // Reference to the specific document
      await docRef.update({
        lastUpdated: new Date().toISOString(), // Update the document with a new timestamp
      });
    });

    console.log("All users updated successfully!");
  } catch (error) {
    console.error("Error updating users:", error);
  }
};

// Schedule the task to run every 1 minute
cron.schedule("*/1 * * * *", updateAllUsers);

// Alternatively, you can use setInterval:
// setInterval(updateAllUsers, 60 * 1000); // 60,000 milliseconds = 1 minute
// Load environment variables
dotenv.config();

const serviceAccount = {
  type: "service_account",
  project_id: process.env.FIREBASE_PROJECT_ID,
  private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
  private_key: process.env.FIREBASE_PRIVATE_KEY,
  client_email: process.env.FIREBASE_CLIENT_EMAIL,
  client_id: process.env.FIREBASE_CLIENT_ID,
  auth_uri: process.env.FIREBASE_AUTH_URI,
  token_uri: process.env.FIREBASE_TOKEN_URI,
  auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_CERT,
  client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT,
  universe_domain: "googleapis.com",
};
const JWT_SECRET = process.env.JWT_SECRET;


admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: "gs://skillex-990d4.firebasestorage.app"
  , // 🔥 Replace with your Firebase Storage bucket
});

const bucket = admin.storage().bucket();
console.log("🔥 Firebase Storage Bucket Connected:", bucket.name);
const storage = multer.memoryStorage(); // ✅ Stores file in memory before uploading
const upload = multer({ storage: multer.memoryStorage() });




// Initialize Firebase Admin SDK
const db = admin.firestore();
const auth = admin.auth(); // Get Firebase Auth instance

// Get Firestore instance
// Test connection
db.collection("test")
  .get()
  .then(() => console.log("✅ Firestore Connected Successfully"))
  .catch((err) => console.error("❌ Firestore Connection Failed:", err));
  if (!JWT_SECRET) {
    console.error("❌ JWT_SECRET is not defined in .env file.");
    process.exit(1);
  } else {
    console.log("✅ JWT_SECRET Loaded Successfully");
  }
  
const server = express();
server.use(bodyParser.json());
server.use(cors());
server.use(fileUpload());
// Helper function to generate JWT Token
const generateJWT = (userId, email, role) => {
  return jwt.sign({ userId, email, role }, JWT_SECRET, { expiresIn: "7d" });
};

// 🔹 Email & Password Signup API
// 🔹 Email & Password Signup API
server.post("/api/signup", async (req, res) => {
  const { name, email, password, token, role } = req.body;

  if (!name || !email || !password || !token || !role) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    const { uid } = decodedToken;

    const userRef = db.collection("Skillex").doc("userslogin").collection("users").doc(uid);
    const userSnap = await userRef.get();

    if (userSnap.exists) {
      return res.status(400).json({ success: false, message: "User already exists!" });
    }

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    await userRef.set({
      userId: uid,
      name,
      email,
      password: hashedPassword,
      role,
      profilePicture: "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png",
      birthdate: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      report: 0,
      reportDescription: "No reports yet.",
      isBlocked: false,
      reportedByUserId: "",
      status: "",
      resolvedAt: "",
      latitude: "",
      longitude: "",
    
      // Additional Fields
      area: "",
      phoneNumber: "", // Phone number as a string
      bio: "", // Bio as a string
      gender: "", // Gender as a string
      hobbies: [], // Hobbies as an array
    
      // Social Features
      followers: [], // List of userIds who follow this user
      following: [], // List of userIds whom this user follows
      followRequestsSent: [], // UserIds to whom follow request is sent
      followRequestsReceived: [], // UserIds who sent a follow request
    
      // Skills and Interests
      skills: [], // Array of skills
      interests: [], // Array of interests
    
      // Reporting & Moderation
      reportCount: 0,
      reportDescription: "No reports yet.",
      isBlocked: false,
      reportedByUserId: [], // List of userIds who reported this user
      status: "", // Active, Inactive, Suspended, etc.
      resolvedAt: "",
    
      // Verification
      isVerified: false, // Whether the user is verified or not
    });

    const jwtToken = generateJWT(uid, email, role);  // Pass role to the JWT
    res.json({ success: true, message: "Signup successful!", token: jwtToken });
  } catch (error) {
    res.status(400).json({ success: false, message: "Invalid token", error: error.message });
  }
});

server.put("/api/updateReport", async (req, res) => {
  const { userId, increment } = req.body;

  try {
    const userRef = db.collection("Skillex").doc("userslogin").collection("users").doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const userData = userSnap.data();
    const newReportCount = userData.report + increment;
    const newStatus = newReportCount > 0 ? "pending" : ""; // Change status if reported

    await userRef.update({
      report: newReportCount,
      status: newStatus,
      updatedAt: new Date().toISOString()
    });

    res.json({ success: true, message: "Report count updated!" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating report count", error: error.message });
  }
});

server.put("/api/resolveReport", async (req, res) => {
  const { userId } = req.body;

  try {
    const userRef = db.collection("Skillex").doc("userslogin").collection("users").doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await userRef.update({
      status: "completed",
      resolvedAt: new Date().toISOString()
    });

    res.json({ success: true, message: "Report resolved successfully!" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error resolving report", error: error.message });
  }
});

// 🔹 Email & Password Login API
server.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if the email belongs to an admin
    if (
      (email === "admin@skillex.com" || email === "admin1@skillex.com" || email === "admin2@skillex.com") &&
      password === "REMOVED"
    ) {
      const token = generateJWT("admin-id", email, "admin");
      return res.json({ success: true, message: "Admin login successful!", token, role: "admin" });
    }

    // Retrieve user details from Firebase Authentication
    const userRecord = await admin.auth().getUserByEmail(email);
    const userId = userRecord.uid;
    
    // Get user data from Firestore
    const userRef = db.collection("Skillex").doc("userslogin").collection("users").doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return res.status(400).json({ success: false, message: "User not found" });
    }

    const userData = userSnap.data();

    // Compare the password with the stored hashed password
    const isPasswordValid = await bcrypt.compare(password, userData.password);
    if (!isPasswordValid) {
      return res.status(400).json({ success: false, message: "Invalid password" });
    }

    // Ensure role exists, default to "user" if undefined
    const role = userData.role || "user";

    // Generate JWT with user ID, email, and role
    const token = generateJWT(userId, email, role);

    res.json({ success: true, message: "Login successful!", token, role });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error logging in.", error: error.message });
  }
});



// 🔹 Google Signup API
server.post("/api/google-signup", async (req, res) => {
  const { token } = req.body;

  if (!token) return res.status(400).json({ success: false, message: "Missing ID token" });

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    const { uid, email, name, picture } = decodedToken;
    const userRef = db.collection("Skillex").doc("userslogin").collection("users").doc(uid);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      // Set up user data in Firestore
      await userRef.set({
        userId: uid,
        name,
        email,
        role,
        profilePicture: "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png",
        birthdate: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        report: 0,
        reportDescription: "No reports yet.",
        isBlocked: false,
        reportedByUserId: "",
        status: "",
        resolvedAt: "",
        latitude: "",
        longitude: "",
      
        // Additional Fields
        area: "",
        phoneNumber: "", // Phone number as a string
        bio: "", // Bio as a string
        gender: "", // Gender as a string
        hobbies: [], // Hobbies as an array
      
        // Social Features
        followers: [], // List of userIds who follow this user
        following: [], // List of userIds whom this user follows
        followRequestsSent: [], // UserIds to whom follow request is sent
        followRequestsReceived: [], // UserIds who sent a follow request
      
        // Skills and Interests
        skills: [], // Array of skills
        interests: [], // Array of interests
      
        // Reporting & Moderation
        reportCount: 0,
        reportDescription: "No reports yet.",
        isBlocked: false,
        reportedByUserId: [], // List of userIds who reported this user
        status: "", // Active, Inactive, Suspended, etc.
        resolvedAt: "",
      
        // Verification
        isVerified: false, // Whether the user is verified or not
      });
    }

    const jwtToken = generateJWT(uid, email, "user");
    res.json({ success: true, message: "Google Signup successful!", token: jwtToken });
  } catch (error) {
    res.status(400).json({ success: false, message: "Invalid token", error: error.message });
  }
});


// 🔹 Google Login API
server.post("/api/google-login", async (req, res) => {
  const { token } = req.body;

  if (!token) return res.status(400).json({ success: false, message: "Missing ID token" });

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    const { uid, email, name, picture } = decodedToken;

    const userRef = db.collection("Skillex").doc("userslogin").collection("users").doc(uid);
    const userSnap = await userRef.get();

    let role = "user"; // Default role

    if (userSnap.exists) {
      role = userSnap.data().role || "user"; // Get existing role if available
    } else {
      await userRef.set({
        userId: uid,
        name,
        email,
        role,
        profilePicture: "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png",
        birthdate: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        report: 0,
        reportDescription: "No reports yet.",
        isBlocked: false,
        reportedByUserId: "",
        status: "",
        resolvedAt: "",
        latitude: "",
        longitude: "",
      
        // Additional Fields
        area: "",
        phoneNumber: "", // Phone number as a string
        bio: "", // Bio as a string
        gender: "", // Gender as a string
        hobbies: [], // Hobbies as an array
      
        // Social Features
        followers: [], // List of userIds who follow this user
        following: [], // List of userIds whom this user follows
        followRequestsSent: [], // UserIds to whom follow request is sent
        followRequestsReceived: [], // UserIds who sent a follow request
      
        // Skills and Interests
        skills: [], // Array of skills
        interests: [], // Array of interests
      
        // Reporting & Moderation
        reportCount: 0,
        reportDescription: "No reports yet.",
        isBlocked: false,
        reportedByUserId: [], // List of userIds who reported this user
        status: "", // Active, Inactive, Suspended, etc.
        resolvedAt: "",
      
        // Verification
        isVerified: false, // Whether the user is verified or not
      });
    }

    const jwtToken = generateJWT(uid, email, role); // Ensure role is included
    res.json({ success: true, message: "Google Login successful!", token: jwtToken, role });
  } catch (error) {
    console.error("Google Login Error:", error);
    res.status(400).json({ success: false, message: "Invalid token", error: error.message });
  }
});

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(403).json({ success: false, message: "Access denied. No token provided." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET); // Ensure JWT_SECRET is correctly set
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid token." });
  }
};

// ✅ Now using the authentication middleware
server.get("/api/admin", authenticateToken, async (req, res) => {
  try {
    const usersRef = db.collection("Skillex").doc("userslogin").collection("users");
    const snapshot = await usersRef.get();

    console.log("🔍 Debug: Users Found?", !snapshot.empty);

    snapshot.forEach(doc => {
      console.log("📄 User Doc:", doc.id, doc.data());
    });

    if (snapshot.empty) {
      return res.status(404).json({ success: false, message: "No users found." });
    }

    const users = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({ success: true, users });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ success: false, message: "Error fetching users", error: error.message });
  }
});

const verifyToken = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1]; // Extract Bearer token
  if (!token) {
    return res.status(401).json({ success: false, message: "Access Denied! No token provided." });
  }

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified; // Attach user details to request
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired token!" });
  }
};

// Delete user from Firestore & Firebase Authentication
server.delete("/api/reports/:id", verifyToken, async (req, res) => {
  try {
    // 🔒 Admin Authorization Check
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Unauthorized Access! Admin privileges required."
      });
    }

    // 📌 Firestore Reference to User
    const userRef = db
      .collection("Skillex")
      .doc("userslogin")
      .collection("users")
      .doc(req.params.id);

    const userDoc = await userRef.get();
    if (!userDoc.exists) {
      return res.status(404).json({ success: false, message: "User not found in Firestore!" });
    }

    // 🔍 Extract User Data & UID
    const userData = userDoc.data();
    let firebaseUID = userData?.uid;
    console.log("📜 User Data from Firestore:", userData);
    console.log("🆔 Extracted Firebase UID:", firebaseUID);

    // 🚮 Delete User from Firestore
    await userRef.delete();
    console.log(`✅ Firestore: User ${req.params.id} deleted successfully.`);

    // 🔍 If UID is missing, fetch it using email
    if (!firebaseUID && userData?.email) {
      try {
        console.log("📧 Fetching UID by email:", userData.email);
        const userRecord = await auth.getUserByEmail(userData.email);
        firebaseUID = userRecord.uid;
        console.log(`✅ Retrieved UID from email: ${firebaseUID}`);
      } catch (fetchError) {
        console.error("❌ Error retrieving user by email:", fetchError);
      }
    }

    // 🔥 Delete User from Firebase Authentication
    if (firebaseUID) {
      await auth.deleteUser(firebaseUID);
      console.log(`✅ Firebase Auth: User ${firebaseUID} deleted successfully.`);
    } else {
      console.log(`⚠️ No UID found for Firestore user ${req.params.id}, skipping Firebase Auth deletion.`);
    }

    // ✅ Success Response (204 No Content)
    res.status(204).send();
  } catch (error) {
    console.error("🚨 Error deleting user:", error);
    res.status(500).json({ success: false, message: "🚨 Server Error", error: error.message });
  }
});

const authenticateAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Unauthorized Access! Admin privileges required." });
  }
  next();
};
server.put("/api/users/:userId/complete", authenticateAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const db = admin.firestore();
    
    // Correctly reference the subcollection inside 'userslogin'
    const userRef = db.collection("Skillex").doc("userslogin").collection("users").doc(userId);
    
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ success: false, message: "User report not found" });
    }

    const userData = userDoc.data();

    if (userData.status !== "Pending") {
      return res.status(400).json({ success: false, message: "Report is already completed or in a different state" });
    }

    await userRef.update({ status: "Completed" });

    return res.json({ success: true, message: "Report marked as completed successfully" });
  } catch (error) {
    console.error("🚨 Error updating report status:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
});

const validateUserToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    console.error("❌ No Bearer Token");
    return res.status(401).json({ error: "Unauthorized - No Bearer Token" });
  }

  const token = authHeader.split(" ")[1]; // Extract the token

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (!decoded || !decoded.email) {
      console.error("❌ Token decoded without Email:", decoded);
      return res.status(400).json({ error: "Invalid Token - No Email" });
    }

    console.log("✅ Token verified, Email:", decoded.email);
    req.user = decoded; // Attach decoded user info to request
    next(); // Proceed to next middleware or route handler
  } catch (err) {
    console.error("❌ Token verification error:", err);
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token has expired. Please log in again." });
    }
    return res.status(403).json({ error: "Invalid or Expired Token" });
  }
};

// Route to get user details by email
server.get("/api/users/email/:email", validateUserToken, async (req, res) => {
  try {
    const authEmail = req.user.email; // Extracted from verified token
    const requestedEmail = req.params.email;

    // Prevent unauthorized access
    if (authEmail !== requestedEmail) {
      console.error("❌ Unauthorized access attempt by:", authEmail);
      return res.status(403).json({ error: "Unauthorized access" });
    }

    // Fetch user data from Firestore using email
    const usersCollection = db.collection("Skillex").doc("userslogin").collection("users");
    const querySnapshot = await usersCollection.where("email", "==", requestedEmail).get();

    if (querySnapshot.empty) {
      console.error("❌ User not found:", requestedEmail);
      return res.status(404).json({ error: "User not found" });
    }

    // Extract user data
    const userData = querySnapshot.docs[0].data();

    res.json({ name: userData.name }); // Send only necessary data
  } catch (error) {
    console.error("❌ Error fetching user:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// ✅ Route: Fetch User Name from Firebase Firestore (No Token Required)
// 🔹 Fix "Cannot GET /"
server.get("/", (req, res) => {
  res.send("Welcome to Skillex API!");
});

server.put("/api/users/location", async (req, res) => {
  const { email, latitude, longitude } = req.body;

  if (!email || latitude === undefined || longitude === undefined) {
    console.error("❌ Missing data:", { email, latitude, longitude });
    return res.status(400).json({ error: "Missing required data" });
  }

  try {
    const db = admin.firestore();
    const usersRef = db.collection("Skillex").doc("userslogin").collection("users");

    // Fetch UID using email
    const snapshot = await usersRef.where("email", "==", email).get();

    if (snapshot.empty) {
      console.error(`❌ No user found for email: ${email}`);
      return res.status(404).json({ error: "User not found" });
    }

    let userDoc;
    snapshot.forEach((doc) => {
      userDoc = { uid: doc.id, ...doc.data() };
    });

    const uid = userDoc.uid;

    console.log(`✅ Found UID: ${uid} for email: ${email}`);
    console.log(`📍 Updating location: Latitude: ${latitude}, Longitude: ${longitude}`);

    const userRef = usersRef.doc(uid);
    await userRef.update({
      latitude: String(latitude),
      longitude: String(longitude),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log("✅ User location updated successfully!");
    res.json({ message: "User location updated successfully" });
  } catch (error) {
    console.error("❌ Error updating location:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});


server.get("/api/users/matchmaking/:email", async (req, res) => {
  try {
      const userEmail = req.params.email;
      console.log("🔄 Fetching user and nearby users for:", userEmail);

      const userRef = db.collection("Skillex").doc("userslogin").collection("users").where("email", "==", userEmail);
      const userSnapshot = await userRef.get();

      if (userSnapshot.empty) {
          return res.status(404).json({ message: "User not found" });
      }

      const userData = userSnapshot.docs[0].data();
      const userCoords = {
          latitude: parseFloat(userData.latitude),
          longitude: parseFloat(userData.longitude),
      };

      const usersRef = db.collection("Skillex").doc("userslogin").collection("users").where("email", "!=", userEmail);
      const usersSnapshot = await usersRef.get();

      if (usersSnapshot.empty) {
          return res.json({ user: userData, nearbyUsers: [] });
      }

      const nearbyUsers = usersSnapshot.docs
          .map(doc => {
              const user = doc.data();
              if (!user.latitude || !user.longitude) return null;

              const otherUserCoords = {
                  latitude: parseFloat(user.latitude),
                  longitude: parseFloat(user.longitude),
              };

              const distance = haversine(userCoords, otherUserCoords) / 1000;
              return { ...user, distance };
          })
          .filter(user => user && user.distance <= 10);

      console.log("✅ Nearby Users:", nearbyUsers);

      res.json({ user: userData, nearbyUsers });
  } catch (err) {
      console.error("❌ Error fetching matchmaking data:", err);
      res.status(500).json({ message: "Server error" });
  }
});

server.get("/api/users/search-area-api/:area", async (req, res) => {
  try {
      const area = req.params.area.toLowerCase();
      console.log("Searching users in area:", area);

      const usersRef = db.collection("Skillex").doc("userslogin").collection("users");
      const query = usersRef.where("area", ">=", area).where("area", "<=", area + "\uf8ff");

      const usersSnapshot = await query.get();

      if (usersSnapshot.empty) {
          console.log("No users found in the specified area.");
          return res.json({ users: [] });
      }

      const users = usersSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));

      console.log("Users in area:", users);

      res.json({ users });
  } catch (err) {
      console.error("Error searching users:", err);
      res.status(500).json({ message: "Server error" });
  }
});

server.put("/api/users/email/:email", async (req, res) => {
  try {
      const { email } = req.params;
      const updates = req.body;

      const usersCollection = db.collection("Skillex").doc("userslogin").collection("users");
      const snapshot = await usersCollection.where("email", "==", email).get();

      if (snapshot.empty) {
          return res.status(404).json({ error: "User not found" });
      }

      const userDoc = snapshot.docs[0].ref;
      await userDoc.update(updates);

      // Fetch the updated user data and send it back to the client
      const updatedUserDoc = await userDoc.get();
      const updatedUserData = updatedUserDoc.data();

      res.json({ success: true, message: "Profile updated successfully!", data: updatedUserData });
  } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ error: "Internal Server Error" });
  }
});


// New endpoint to fetch all user data
server.get("/api/users/email/:email/all", async (req, res) => {
  try {
      const { email } = req.params;

      const usersCollection = db.collection("Skillex").doc("userslogin").collection("users");
      const snapshot = await usersCollection.where("email", "==", email).get();

      if (snapshot.empty) {
          return res.status(404).json({ error: "User not found" });
      }

      const userDoc = snapshot.docs[0];
      const userData = userDoc.data();

      // Send all user data back to the client
      res.json({
          success: true,
          data: userData,
      });
  } catch (error) {
      console.error("Error fetching user data:", error);
      res.status(500).json({ error: "Internal Server Error" });
  }
});



server.get("/api/users/verification-status/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const usersCollection = db.collection("Skillex").doc("userslogin").collection("users");

    // Query user by email
    const userSnapshot = await usersCollection.where("email", "==", email).get();

    if (userSnapshot.empty) {
      return res.status(404).json({ error: "User not found" });
    }

    let userData;
    userSnapshot.forEach((doc) => {
      userData = doc.data();
    });

    // Return verification status
    res.json({ isVerified: userData.isVerified || false });
  } catch (error) {
    res.status(500).json({ error: "Server error", details: error.message });
  }
});


server.post("/api/users/email/:email/upload", upload.single("file"), async (req, res) => {
  try {
    console.log("📥 Upload Request Received for:", req.params.email);

    const { email } = req.params;

    if (!req.file) {
      console.error("❌ No file uploaded.");
      return res.status(400).json({ error: "No file uploaded" });
    }

    console.log("📦 File Received:", req.file.originalname, "| Size:", req.file.size, "bytes");

    // Generate a unique filename
    const fileName = `user_documents/${Date.now()}_${req.file.originalname}`;
    const file = bucket.file(fileName);

    // Upload file to Firebase Storage
    await file.save(req.file.buffer, {
      metadata: { contentType: req.file.mimetype },
    });

    console.log("✅ File uploaded to Firebase Storage:", fileName);

    // Generate a public URL
    const fileUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
    console.log("🔗 File URL:", fileUrl);

    // Store file URL in Firestore
    const db = admin.firestore();
    const usersCollection = db.collection("Skillex").doc("userslogin").collection("users");
    const snapshot = await usersCollection.where("email", "==", email).get();

    if (snapshot.empty) {
      console.error("❌ User not found in database:", email);
      return res.status(404).json({ error: "User not found" });
    }

    const userDoc = snapshot.docs[0].ref;
    await userDoc.update({ govtDoc: fileUrl });

    console.log("✅ File URL stored in Firestore for user:", email);
    res.json({ success: true, fileUrl });
  } catch (error) {
    console.error("❌ Error uploading file:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

// Backend (Node.js/Express)

server.get("/api/users/email/:email", async (req, res) => {
  const email = req.params.email;
  console.log(`📩 Fetching user details for email: ${email}`);

  try {
      const userRef = db.collection("Skillex").doc("userslogin").collection("users").where("email", "==", email);
      const userSnapshot = await userRef.get();

      if (userSnapshot.empty) {
          console.warn("❌ No user found with this email.");
          return res.status(404).json({ message: "User not found." });
      }

      const userDoc = userSnapshot.docs[0];
      const userData = userDoc.data();

      console.log("✅ User found:", userData);

      res.status(200).json({
          userId: userData.userId || userDoc.id, // Firestore ID as fallback
          name: userData.name || "Unknown User",
          email: userData.email || email
      });

  } catch (error) {
      console.error("❌ Error fetching user ID:", error);
      res.status(500).json({ message: "Server error" });
  }
});

server.post("/api/users/accept-follow-request", async (req, res) => {
  try {
      const { userEmail, requesterId } = req.body;

      console.log(`Attempting to accept follow request for user ${userEmail} from ${requesterId}`);

      // Step 1: Fetch the user and the requester documents from Firestore
      const usersRef = db.collection("Skillex").doc("userslogin").collection("users");
      const userRef = usersRef.where("email", "==", userEmail);
      const requesterRef = usersRef.where("userId", "==", requesterId);

      const [userSnapshot, requesterSnapshot] = await Promise.all([userRef.get(), requesterRef.get()]);

      if (userSnapshot.empty || requesterSnapshot.empty) {
          console.log('Either the user or the requester was not found');
          return res.status(404).json({ message: "User or requester not found" });
      }

      const userDoc = userSnapshot.docs[0];
      const requesterDoc = requesterSnapshot.docs[0];

      const userData = userDoc.data();
      const requesterData = requesterDoc.data();

      console.log(`User data: ${JSON.stringify(userData)}`);
      console.log(`Requester data: ${JSON.stringify(requesterData)}`);

      // Check if the request exists
      if (!userData.followRequestsReceived.includes(requesterId)) {
          return res.status(400).json({ message: "Follow request does not exist." });
      }

      // Step 2: Update the user's document:
      // Move requester from followRequestsReceived to followers
      const updatedFollowRequestsReceived = userData.followRequestsReceived.filter(id => id !== requesterId);
      const updatedFollowers = [...(userData.followers || []), requesterId];

      // Step 3: Update the requester's document:
      // Remove user from requester's followRequestsSent and add user to following
      const updatedFollowRequestsSent = requesterData.followRequestsSent.filter(id => id !== userEmail);
      const updatedFollowing = [...(requesterData.following || []), userData.userId];

      // Step 4: Perform the update operations in Firestore
      await Promise.all([
          userDoc.ref.update({
              followRequestsReceived: updatedFollowRequestsReceived,
              followers: updatedFollowers,
          }),
          requesterDoc.ref.update({
              followRequestsSent: updatedFollowRequestsSent,
              following: updatedFollowing,
          })
      ]);

      console.log(`Follow request accepted for user ${userEmail} from ${requesterId}`);

      res.json({ message: "Follow request accepted successfully" });
  } catch (error) {
      console.error("Error accepting follow request:", error);
      res.status(500).json({ message: "Failed to accept follow request" });
  }
});

server.post("/api/users/send-follow-request", async (req, res) => {
  const { currentUserId, otherUserId } = req.body;

  if (!currentUserId || !otherUserId) {
      return res.status(400).json({ message: "Missing currentUserId or otherUserId." });
  }

  try {
      // Reference to the logged-in user's document
      const currentUserRef = db.collection("Skillex").doc("userslogin").collection("users").doc(currentUserId);

      // Reference to the other user's document
      const otherUserRef = db.collection("Skillex").doc("userslogin").collection("users").doc(otherUserId);

      // Check if the users exist
      const currentUserDoc = await currentUserRef.get();
      const otherUserDoc = await otherUserRef.get();

      if (!currentUserDoc.exists || !otherUserDoc.exists) {
          return res.status(404).json({ message: "One or both users not found." });
      }

      // Check if the request is already sent or if users are already following each other
      const currentUserData = currentUserDoc.data();
      const otherUserData = otherUserDoc.data();

      if (currentUserData.followRequestsSent.includes(otherUserId) || otherUserData.followers.includes(currentUserId)) {
          return res.status(400).json({ message: "Follow request already sent or users are already following each other." });
      }

      // Update the logged-in user's followRequestsSent
      await currentUserRef.update({
          followRequestsSent: admin.firestore.FieldValue.arrayUnion(otherUserId),
      });

      // Update the other user's followRequestsReceived
      await otherUserRef.update({
          followRequestsReceived: admin.firestore.FieldValue.arrayUnion(currentUserId),
      });

      res.status(200).json({ message: "Follow request sent successfully." });
  } catch (err) {
      console.error("Error sending follow request:", err);
      res.status(500).json({ message: "Server error" });
  }
});


server.get("/api/users/id/:userId", async (req, res) => {
  try {
      const userId = req.params.userId;
      console.log(`Fetching user name for user ID: ${userId}`);

      const userRef = db.collection("Skillex").doc("userslogin").collection("users").doc(userId);
      const userSnapshot = await userRef.get();

      if (!userSnapshot.exists) {
          console.log(`User with ID ${userId} not found`);
          return res.status(404).json({ message: `User ${userId} not found` });
      }

      const userData = userSnapshot.data();
      if (!userData.name) {
          console.log(`User ${userId} has no name`);
          return res.status(404).json({ message: `User ${userId} has no name` });
      }

      const userName = userData.name;

      console.log(`User name found: ${userName}`);

      res.json({ name: userName });
  } catch (error) {
      console.error("Error fetching user name:", error);
      if (error.code === 'ECONNRESET') {
          res.status(500).json({ message: `Connection reset while fetching user ${req.params.userId}` });
      } else {
          res.status(500).json({ message: `Error fetching user ${req.params.userId}` });
      }
  }
});

server.get("/api/users/email/:email/followers", async (req, res) => {
  const email = req.params.email;

  try {
      const usersCollection = db.collection("Skillex").doc("userslogin").collection("users");

      // Find the user by email
      const userQuery = await usersCollection.where("email", "==", email).get();

      if (userQuery.empty) {
          console.log(`❌ User with email ${email} not found.`);
          return res.status(404).json({ message: "User not found" });
      }

      const userDoc = userQuery.docs[0]; // Get the first matching document
      const userData = userDoc.data();

      console.log("📝 User Data:", userData); // ✅ Log user data to check if followers exist

      const followers = userData.followers || [];

      if (followers.length === 0) {
          console.log(`⚠ No followers found for ${email}.`);
          return res.json({ followers: [] });
      }

      console.log(`👥 Followers found: ${followers.length} users.`, followers); // ✅ Log the followers array

      // Fetch follower details (userId & name)
      const followersData = await Promise.all(
          followers.map(async (followerId) => {
              const followerRef = usersCollection.doc(followerId);
              const followerSnap = await followerRef.get();

              if (!followerSnap.exists) {
                  console.log(`⚠ Follower with ID ${followerId} does not exist.`);
                  return null;
              }

              const followerData = followerSnap.data();
              return { userId: followerId, name: followerData.name || "Unknown" };
          })
      );

      console.log("✅ Followers Data (User Details):", followersData.filter(Boolean)); // ✅ Log actual fetched details

      res.json({ followers: followersData.filter(Boolean) }); // Remove null values
  } catch (error) {
      console.error("❌ Error fetching followers:", error);
      res.status(500).json({ message: "Server error" });
  }
});

server.post("/api/chat/messages", async (req, res) => {
  const { senderId, recipientId, text, timestamp } = req.body;

  if (!senderId || !recipientId || !text) {
    return res.status(400).json({ message: "Missing required fields." });
  }

  try {
    // Reference to the "messages" collection
    const messagesRef = db.collection("messages");

    // Add a new message document
    await messagesRef.add({
      senderId,
      recipientId,
      text,
      timestamp: timestamp || new Date().toISOString(),
    });

    res.status(201).json({ message: "Message stored successfully." });
  } catch (error) {
    console.error("❌ Error storing message:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Fetch messages between two users
server.get("/api/chat/messages", async (req, res) => {
  const { userId1, userId2 } = req.query;

  if (!userId1 || !userId2) {
    return res.status(400).json({ message: "Missing user IDs." });
  }

  try {
    const messagesRef = db.collection("messages");

    // 🔹 Fetch messages sent from userId1 to userId2
    const sentMessagesQuery = messagesRef
      .where("senderId", "==", userId1)
      .where("recipientId", "==", userId2)
      .orderBy("timestamp", "asc");

    // 🔹 Fetch messages sent from userId2 to userId1
    const receivedMessagesQuery = messagesRef
      .where("senderId", "==", userId2)
      .where("recipientId", "==", userId1)
      .orderBy("timestamp", "asc");

    // Run both queries asynchronously
    const [sentMessagesSnapshot, receivedMessagesSnapshot] = await Promise.all([
      sentMessagesQuery.get(),
      receivedMessagesQuery.get(),
    ]);

    const messages = [];

    sentMessagesSnapshot.forEach((doc) => messages.push(doc.data()));
    receivedMessagesSnapshot.forEach((doc) => messages.push(doc.data()));

    // 🔹 Sort messages by timestamp after merging both queries
    messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    res.json({ messages });
  } catch (error) {
    console.error("❌ Error fetching messages:", error);
    res.status(500).json({ message: "Server error" });
  }
});


server.get("/api/users/userId/:email", async (req, res) => {
  const email = req.params.email;
  console.log(`📩 Fetching user ID for email: ${email}`);

  try {
      const userRef = db.collection("Skillex").doc("userslogin").collection("users").where("email", "==", email);
      const userSnapshot = await userRef.get();

      if (userSnapshot.empty) {
          console.warn("❌ No user found with this email.");
          return res.status(404).json({ message: "User not found." });
      }

      const userDoc = userSnapshot.docs[0];
      const userData = userDoc.data();

      console.log("✅ User found:", userData);

      res.status(200).json({
          userId: userData.userId || userDoc.id, // Firestore document ID as fallback
          name: userData.name || "Unknown User",
          email: userData.email || email
      });

  } catch (error) {
      console.error("❌ Error fetching user ID:", error);
      res.status(500).json({ message: "Server error" });
  }
});

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
