// Kon sa socket kaun si ride se connected hai
const rideRooms = {}; // rideId → { userId, driverId }

module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    // User ya driver ride room mein join kare
    socket.on("join-ride", ({ rideId, role }) => {
      socket.join(`ride-${rideId}`);
      if (!rideRooms[rideId]) rideRooms[rideId] = {};
      rideRooms[rideId][role] = socket.id;
      console.log(`${role} joined ride-${rideId}`);
    });

    // Driver apni location bhejta hai → user ko forward karo
    socket.on("driver-location", ({ rideId, lat, lng }) => {
      socket.to(`ride-${rideId}`).emit("driver-moved", { lat, lng });
    });

    // Driver ne ride accept ki
    socket.on("ride-accepted", ({ rideId, driver }) => {
      socket.to(`ride-${rideId}`).emit("driver-assigned", driver);
    });

    // OTP verify → ride start
    socket.on("ride-started", ({ rideId }) => {
      io.to(`ride-${rideId}`).emit("ride-started");
    });

    // Ride complete
    socket.on("ride-done", ({ rideId, fare }) => {
      io.to(`ride-${rideId}`).emit("ride-completed", { fare });
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.id);
    });
  });
};
