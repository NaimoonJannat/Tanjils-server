const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion } = require("mongodb");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: ["http://localhost:5173"],
    credentials: true,
  })
);
app.use(express.json());

// MongoDB URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.3ywizof.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Mongo Client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    console.log("MongoDB Connected");

    const database = client.db("tanjils");

   
    const treatmentCollection = database.collection("treatments");

    // GET ALL TREATMENTS
   app.get("/api/treatments", async (req, res) => {
  const result = await treatmentCollection.find({}).toArray();
  res.send(result); 
});

    // GET SINGLE TREATMENT
    app.get("/api/treatments/:slug", async (req, res) => {
      try {
        const slug = req.params.slug;

        const result = await treatmentCollection.findOne({ slug });

        if (!result) {
          return res.status(404).send({ message: "Treatment not found" });
        }

        res.send(result);
      } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Failed to fetch treatment" });
      }
    });

  } catch (error) {
    console.error(error);
  }
}

run().catch(console.dir);

// Root route
app.get("/", (req, res) => {
  res.send("Tanjil's Server is Running");
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});