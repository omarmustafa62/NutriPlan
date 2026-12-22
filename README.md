# NutriPlan — Nutrition & Fitness Planner

A nutrition and fitness planner built with vanilla JavaScript on top of a meals API and the Open Food Facts database. It lets a user browse and search meals, read full recipe details with a nutrition breakdown, log what they eat, and follow their daily and weekly totals.

## Highlights
- Browse meals by category and by area, and search meals by name
- Grid and list views for the recipe results
- Meal details with ingredients, instructions, a video and a nutrition breakdown
- Log a meal with a number of servings, stored in the browser, and delete or clear the log
- Today's totals and a weekly overview built from the logged meals
- Product scanner: look a product up by barcode or by name through Open Food Facts
- Loading, empty and error states for the requests

## Built With
- HTML5
- CSS3, with Tailwind utility classes
- Vanilla JavaScript, fetch and async/await
- Font Awesome
- A meals and nutrition API, and the Open Food Facts API

## Run Locally
Clone the repository, then open `index.html` in a browser.

## Project Structure
- `index.html` — page markup for the app sections
- `src/css/` — stylesheets
- `src/js/main.js` — app logic: meals, filters, meal details, food log and statistics
- `src/js/ui/components.js` — shared UI markup helpers
- `src/images/` — icons

> Meals and nutrition come from a public API and the food log is stored in the browser; the app has no account system or backend of its own.

Created by **Omar Mustafa**.
