// Edit prices, packages and add-ons here. Every page reads from this file.
window.SHINE = {
  // Bookings go to Netlify Forms (Site > Forms in your Netlify dashboard).
  BOOKING_ENDPOINT: "netlify",
  packages: [
    { id: "signature", name: "Signature Wash", price: 95, hours: "About 2 hours",
      blurb: "The maintenance clean that keeps a detailed car detailed.",
      items: ["Foam pre-wash and two-bucket hand wash", "Wheels, tires and door jambs", "Streak-free glass", "Interior vacuum and wipe-down"] },
    { id: "full", name: "Full Detail", price: 295, hours: "About 5 hours",
      blurb: "Inside and out, back to the way it left the factory.",
      items: ["Everything in Signature Wash", "Clay bar and iron decontamination", "Steam-cleaned interior, leather conditioned", "Six-month paint sealant"] },
    { id: "ceramic", name: "Correction + Ceramic", price: 1100, hours: "Two days", from: true,
      blurb: "Paint corrected under inspection light, then coated for years.",
      items: ["Everything in Full Detail", "One-step machine paint correction", "Multi-year ceramic coating", "Wheels and glass coated"] },
  ],
  sizes: [
    { id: "car", name: "Coupe or sedan", mult: 1 },
    { id: "suv", name: "SUV or crossover", mult: 1.15 },
    { id: "truck", name: "Truck or large SUV", mult: 1.3 },
  ],
  addons: [
    { id: "engine", name: "Engine bay detail", price: 45 },
    { id: "lights", name: "Headlight restoration", price: 85 },
    { id: "pet", name: "Pet hair removal", price: 40 },
    { id: "odor", name: "Odor treatment", price: 60 },
  ],
  times: ["8:00 AM", "10:30 AM", "1:00 PM", "3:30 PM"],
};
