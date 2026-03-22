// import express from "express";
// import Pokemon from "../models/pokemonModel.js";
// import {faker} from "@faker-js/faker/locale/nl";
//
// const router = express.Router();
//
// router.post("/seed", async (req, res) => {
//     const pokemons = []
//
//     await Pokemon.deleteMany({});
//
//     // const amount = req.body.amount ?? 10;
//
//     for (let i = 0; i <10; i++){
//
//         const pokemon = Pokemon ({
//             name: faker.animal.petName(),
//             pokedexDescription: faker.lorem.text(),
//             type: faker.person.fullName(),
//         })
//
//         pokemon.save();
//
//         pokemons.push(pokemon);
//     }
//
//     res.json(pokemons);
// })
//
// router.get("/", async (req, res) => {
//     const pokemons = await Pokemon.find({}, '-pokedexDescription');
//
//     res.json(pokemons);
// });
//
// export default router

import express from "express";
import Pokemon from "../models/pokemonModel.js";
import {faker} from "@faker-js/faker/locale/nl";

const router = express.Router();

router.use((req, res, next) => {

    res.setHeader("Access-Control-Allow-Origin", "*");

    console.log("Check accept header");
    if (req.headers.accept === "application/json") {
        next();
    } else {
        if (req.method === "OPTIONS") {
            next();
        } else {
            res.status(406).json({
                message: "Webservice only supports json. Did you forget the Accept header?"
            });
        }
    }
});


// seeder
router.post("/", async (req, res, next) => {
    if (req.body?.method && req.body.method === "SEED") {

        const pokemons = [];
        await Pokemon.deleteMany({});

        const amount = req.body?.amount ?? 0;

        for (let i = 0; i < amount; i++) {
            const pokemon = Pokemon({
                name: faker.animal.petName(),
                pokedexDescription: faker.lorem.text(),
                type: faker.animal.type(),
            });

            pokemon.save();
            pokemons.push(pokemon);
        }

        res.status(201).json(pokemons);

    } else {
        next();
    }
});


router.options("/", (req, res) => {
    res.header("Allow", "GET, POST, OPTIONS");
    res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Accept");
    res.status(204).send();
});

// create
router.post("/", async (req, res) => {

    try {

        const pokemon = Pokemon({
            name: req.body.name,
            pokedexDescription: req.body.pokedexDescription,
            type: req.body.type,

            // // file data (optional)
            // filename: req.file?.filename ?? "",
            // path: req.file?.path ?? "",
            // size: req.file?.size ?? "",
        });

        await pokemon.save();
        res.status(201).json(pokemon);

    } catch (e) {
        res.status(400).json({message: "All fields are required"});
    }
});


router.options("/:id", (req, res) => {
    res.header("Allow", "GET, PUT, PATCH, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Methods", "GET, PUT, PATCH, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Accept");
    res.status(204).send();
});



router.get("/", async (req, res) => {

    const {type, search, page, limit} = req.query;

    const filter = {};

    // type search
    if (type) {
        filter.type = type;
    }

    // name search
    if (search) {
        filter.name = {$regex: search, $options: "i"};
    }

    let query = Pokemon.find(filter, "-pokedexDescription");

    // pagination
    if (page && limit) {

        const pageNumber = parseInt(page);
        const limitNumber = parseInt(limit);

        const skip = (pageNumber - 1) * limitNumber;

        query = query.skip(skip).limit(limitNumber);
    }

    const pokemons = await query;

    // If no Pokémon were found, return a 404 response
    if (pokemons.length === 0) {
        res.status(404).json({message: "Collection not found."});
    } else {

        const pokemonCollection = {
            items: pokemons,
            _links: {
                self: {
                    href: process.env.BASE_URI
                },
                collection: {
                    href: process.env.BASE_URI
                }
            }
        };

        res.status(200).json(pokemonCollection);
    }
});

// read by id
router.get("/:id", async (req, res) => {

    const pokemonId = req.params.id;

    try {
        const pokemon = await Pokemon.findById(pokemonId);

        if (!pokemon) {
            res.status(404).json({message: "Resource not found."});
        } else {
            res.status(200).json(pokemon);
        }

    } catch (e) {
        res.status(404).json({message: "Resource not found."});
    }
});


// update (put)
router.put("/:id", async (req, res) => {

    const pokemonId = req.params.id;

    try {
        const updatedPokemon = await Pokemon.findByIdAndUpdate(
            pokemonId,
            {
                name: req.body.name,
                pokedexDescription: req.body.pokedexDescription,
                type: req.body.type,
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedPokemon) {
            res.status(404).json({message: "Resource not found."});
        } else {
            res.status(200).json(updatedPokemon);
        }

    } catch (e) {
        res.status(400).json({message: "All fields are required."});
    }
});


// update (patch)
router.patch("/:id", async (req, res) => {

    const pokemonId = req.params.id;
    const {name, pokedexDescription, type} = req.body;

    if (!name && !pokedexDescription && !type) {
        return res.status(400).json({
            message: "At least one field must be provided"
        });
    }

    try {
        const updatedPokemon = await Pokemon.findByIdAndUpdate(
            pokemonId,
            {
                ...(name && {name}),
                ...(pokedexDescription && {pokedexDescription}),
                ...(type && {type}),
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedPokemon) {
            return res.status(404).json({
                message: "Resource not found"
            });
        } else {
            res.status(200).json(updatedPokemon);
        }

    } catch (e) {
        res.status(400).json({message: e.message});
    }
});


// delete
router.delete("/:id", async (req, res) => {

    const pokemonId = req.params.id;

    try {
        const deletedPokemon = await Pokemon.findByIdAndDelete(pokemonId);

        if (deletedPokemon) {
            res.status(204).json();
        } else {
            res.status(404).send();
        }

    } catch (e) {
        res.status(404).send();
    }
});


export default router;