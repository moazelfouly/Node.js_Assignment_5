//#region
// Assignment4
// Part1:Simple CRUD Operations Using Express.js:
// ı.For all the following tasks, you must use the fs module to read and write data from a JSON file (e.g.,
// users.json). Do not store or manage data using arrays. (2 Grades)
// 1. Create an API that adds a new user to your users stored in a JSON file. (ensure that the email of the new user doesn’t exist before)(1
// Grades)
// o URL: POST /user

// 2. Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the params. (1 Grade)
// Note: Remember to update the corresponding values in the JSON file
// o URL: PATCH /user/:id

// 3. Create an API that deletes a User by ID. The user id should be retrieved from either the request body or optional params. (1 Grade)
// Note: Remember to delete the user from the file
// o URL: DELETE /user{/:id}

// 4. Create an API that gets a user by their name. The name will be provided as a query parameter. (1 Grade)
// o URL: GET /user/getByName

// 5. Create an API that gets all users from the JSON file. (1 Grade)
// o URL: GET /user

// 6. Create an API that filters users by minimum age. (1 Grade)
// o URL: GET /user/filter

// 7. Create an API that gets User by ID. (1 Grade)
// o URL: GET /user/:id

const fs = require("node:fs");
const express = require("express");
const app = express();
const port = 3000;

app.use(express.json());

if(!fs.existsSync("users.json")) {
  fs.writeFileSync("users.json", "[]", { encoding: "utf-8" });
}
//===================================
//1- Adding a user
//===================================

app.post("/user", (req, res) => {
  const { name, age, email } = req.body;
  if(!name || !age || !email) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const data = fs.readFileSync("users.json", { encoding: "utf-8" });
    const users = JSON.parse(data);

    const existing = users.find(u => u.email === email);
    if(existing) return res.status(409).json({ message: "Email already exists" });

    const newUser = {id: Date.now().toString(), name, age, email};

    users.push(newUser);
    fs.writeFileSync("users.json", JSON.stringify(users, null, 2), { encoding: "utf-8" });

    return res.status(201).json({ message: "New user added", user: newUser });
  } catch(err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

//===================================
//2- Updating an existing user
//===================================

app.patch("/user/:id/", (req, res) => {
  const { name, age, email } = req.body;

  if(!name && !age && !email) {
  return res.status(400).json({ message: "At least one field is required" });
  }
  const userId = req.params.id;

  try {
    const data = fs.readFileSync("users.json", { encoding: "utf-8" });
    const users = JSON.parse(data);

    const user = users.find(u => u.id === userId);
    if(!user) return res.status(404).json({ message: "User not found" });

    if(email) {
      const emailExists = users.find(u => u.email === email && u.id !== userId);
      if(emailExists) return res.status(409).json({ message: "Email already exists" });
      user.email = email;
    }

    if(name) user.name = name;
    if(age) user.age = age;

    fs.writeFileSync("users.json", JSON.stringify(users, null, 2), { encoding: "utf-8" });
    
    return res.status(200).json({ message: "User updated successfully", user });
  } catch(err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

//===================================
//3- Deleting a user by id
//===================================

app.delete("/user{/:id}", (req, res) => {

  const userId = req.params.id || req.body.id;
    if(!userId) {
  return res.status(400).json({ message: "User id is required" });
    }

  try {
    const data = fs.readFileSync("users.json", { encoding: "utf-8" });
    const users = JSON.parse(data);

    const user = users.find(u => u.id === userId);
    if(!user) return res.status(404).json({ message: "User not found" });

    const updatedUsers = users.filter(u => u.id !== userId);

    fs.writeFileSync("users.json", JSON.stringify(updatedUsers, null, 2), { encoding: "utf-8" });
    
    return res.status(200).json({ message: "User deleted successfully", user });
  } catch(err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

//===================================
//4- Getting a user by name
//===================================

app.get("/user/getByName", (req, res) => {

  const userName = req.query.name;

  if(!userName) {
  return res.status(400).json({ message: "Name is required." });
  }

  const data = fs.readFileSync("users.json", { encoding: "utf-8" });
  const users = JSON.parse(data);

  const user = users.find(u => u.name === userName);
  if(!user) return res.status(404).json({ message: "User name not found." });

  res.status(200).json(user);
});

//===================================
//5- Getting all users from json file
//===================================

app.get("/users", (req, res) => {

  try {
    const data = fs.readFileSync("users.json", { encoding: "utf-8" });
    const users = JSON.parse(data);

    res.status(200).json(users);
  } catch(err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

//===================================
//6-  Filtering users by minimum age
//===================================

app.get("/user/filter", (req, res) => {

  const minAge = Number(req.query.minAge);

  if(!minAge || isNaN(minAge)) {
  return res.status(400).json({ message: "Minimum age is required and must be a number." });
}

  try{
  const data = fs.readFileSync("users.json", { encoding: "utf-8" });
  const users = JSON.parse(data);

  const filteredUsers  = users.filter(u => u.age >= minAge);
  if(filteredUsers.length === 0) return res.status(404).json({ message: "No user found." });

  res.status(200).json(filteredUsers);
  }
  catch{
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

//===================================
//7-  Getting users by id
//===================================

app.get("/user/:id", (req, res) => {

  const userId = req.params.id;

  if(!userId) {
  return res.status(400).json({ message: "Id is required." });
  }

  const data = fs.readFileSync("users.json", { encoding: "utf-8" });
  const users = JSON.parse(data);

  const user = users.find(u => u.id === userId);
  if(!user) return res.status(404).json({ message: "User id not found." });

  res.status(200).json(user);
});

app.get("/", (req, res)=>res.send("Home Page"));

app.listen(port, () => console.log(`Server is running on port ${port}`));
//#endregion

//#region
// Part 2: ERD Diagram (1 Grade)
// Musicana records have decided to store information on musicians who perform on their albums in
// a database. The company has wisely chosen to hire you as a database designer


//#endregion