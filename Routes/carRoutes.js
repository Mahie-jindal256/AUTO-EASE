const express = require("express");
const auth = require("../middleware/auth");

const router = express.Router();
const Car = require("../models/Car");
const Booking = require("../models/Booking");
const aiGenerator = require("../services/aiCarGenerator");

// ==========================
// ADD CAR (ADMIN ONLY)
// ==========================
router.post("/", auth(["admin"]), async (req, res) => {
  try {
    const car = new Car(req.body);

    await car.save();

    res.status(201).json(car);
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
});

// ==========================
// GET ALL CARS
// ==========================
router.get("/", async (req, res) => {
  try {
    const cars = await Car.find();

    // Add availability field
    const carsWithAvailability = cars.map((car) => ({
      ...car.toObject(),
      availability: true,
    }));

    res.json(carsWithAvailability);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

// ==========================
// GET DISTINCT CAR TYPES
// ==========================
router.get("/types", async (req, res) => {
  try {
    const types = await Car.distinct("type");

    const sorted = types.sort((a, b) => a.localeCompare(b));

    res.json(sorted);
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
});

// ==========================
// DELETE CAR (ADMIN ONLY)
// ==========================
router.delete("/:id", auth(["admin"]), async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);

    if (!car) {
      return res.status(404).json({
        message: "Car not found",
      });
    }

    res.json({
      message: "Car deleted successfully",
      car,
    });
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
});

// ==========================
// UPDATE CAR (ADMIN ONLY)
// ==========================
router.put("/:carId", auth(["admin"]), async (req, res) => {
  try {
    const { carId } = req.params;

    const updates = req.body;

    const car = await Car.findByIdAndUpdate(carId, updates, {
      new: true,
    });

    if (!car) {
      return res.status(404).json({
        message: "Car not found",
      });
    }

    res.json({
      message: "Car updated successfully",
      car,
    });
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
});

// ==========================
// GET CAR DETAILS
// ==========================
router.get("/:id/details", async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);

    if (!car) {
      return res.status(404).json({
        message: "Car not found",
      });
    }

    // Generate AI data if missing
    if (!car.features || car.features.length === 0) {
      const aug = aiGenerator.generate(car.toObject());

      car.fixedFields = aug.fixedFields;
      car.features = aug.features;
      car.description = aug.description;
      car.areas = aug.areas;
      car.images = aug.images;

      await car.save();
    }

    res.json(car);
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
});

module.exports = router;