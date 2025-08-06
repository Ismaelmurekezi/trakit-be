import express from "express";

// Import routes
import authRoutes from "./routes/authRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

const app = express();

console.log("Debugging route registration...");

try {
  // Test route registration
  app.use("/api/auth", authRoutes);
  console.log("✅ Auth routes registered successfully");

  app.use("/api/expenses", expenseRoutes);
  console.log("✅ Expense routes registered successfully");

  app.use("/api/dashboard", dashboardRoutes);
  console.log("✅ Dashboard routes registered successfully");

  console.log("🎉 All routes registered without errors!");

  // List all registered routes
  console.log("\nRegistered routes:");
  app._router.stack.forEach((middleware) => {
    if (middleware.route) {
      console.log(
        `${Object.keys(middleware.route.methods).join(", ").toUpperCase()} ${
          middleware.route.path
        }`
      );
    } else if (middleware.name === "router") {
      middleware.handle.stack.forEach((handler) => {
        if (handler.route) {
          console.log(
            `${Object.keys(handler.route.methods).join(", ").toUpperCase()} ${
              middleware.regexp.source
            }${handler.route.path}`
          );
        }
      });
    }
  });
} catch (error) {
  console.error("❌ Error registering routes:", error);
  console.error("Stack trace:", error.stack);
}
