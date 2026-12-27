const notFound = (req, res) => {
  res.status(404).json({ message: "Route introuvable" });
};

// Express recognizes an error middleware by its four parameters.
const errorHandler = (error, req, res, next) => {
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ message: "Identifiant ou valeur invalide" });
  }

  // 11000 is the MongoDB code for a duplicate value in a unique index.
  if (error.code === 11000) {
    return res.status(409).json({ message: "Cette valeur existe déjà" });
  }

  // express.json() sends this error when the JSON body is malformed.
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON invalide" });
  }

  console.error(error);
  res.status(500).json({ message: "Erreur interne du serveur" });
};

module.exports = { notFound, errorHandler };
