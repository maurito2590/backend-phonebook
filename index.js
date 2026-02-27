// Must have
const express = require("express");
const morgan = require("morgan");
const app = express();
const cors = require('cors');

app.use(express.json());
app.use(cors());
app.use(express.static('dist'))

morgan.token("data", function getData(req) {
  return JSON.stringify(req.body);
});

app.use(
  morgan(":method :url :status :res[content-length] - :response-time ms :data"),
);

// Data
let persons = [
  {
    id: 1,
    name: "Arto Hellas",
    number: "040-123456",
  },
  {
    id: 2,
    name: "Ada Lovelace",
    number: "39-44-5323523",
  },
  {
    id: 3,
    name: "Dan Abramov",
    number: "12-43-234345",
  },
  {
    id: 4,
    name: "Mary Poppendieck",
    number: "39-23-6423122",
  },
];


// Middlewares
// ** Get data **
app.get("/api/persons", (req, res) => {
  res.json(persons);
});

// ** Get information **
app.get("/info", (req, res) => {
  const date = new Date();
  const person = persons.length;

  res
    .send(
      `
    <p>
      Phonebook has info for ${person} people
    </p>
    <p>
      ${date}
    </p>
  `,
    )
    .end();
});

// ** Get individual info
app.get("/api/persons/:id", (req, res) => {
  const id = Number(req.params.id);
  const name = persons.find((name) => name.id === id);

  if (name) {
    res.json(name);
  } else {
    res.status(404).end();
  }
});

// ** Erase individual info
app.delete("/api/persons/:id", (req, res) => {
  
  const id = Number(req.params.id);

  persons = persons.filter((person) => person.id !== id);

  res.status(204).end();
});

// ** Posting individual info
const generateId = () => {
  const maxId = persons.length > 0 ? Math.max(...persons.map((p) => p.id)) : 0;
  return maxId + 1;
};

app.post("/api/persons", (req, res) => {
  const body = req.body;

  if (!body.name || !body.number) {
    return res.status(400).json({
      error: "Content missing",
    });
  }

  const personExist = persons.find((p) => p.name === body.name);
  const numberExist = persons.find((p) => p.number === body.number);
  if (personExist) {
    return res.status(400).json({
      error: "Name must be unique",
    });
  } else if (numberExist) {
    return res.status(400).json({
      error: "Number already exist",
    });
  }

  const person = {
    name: body.name,
    number: body.number,
    id: generateId(),
  };

  persons = persons.concat(person);

  res.json(person);
});

const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: "unknown endpoint" });
};

app.use(unknownEndpoint);

// Port listening
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
