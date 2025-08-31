# 3D Test Results Plotter with Filtering and Sorting

This is a web-based application that visualizes student test results data as an interactive 3D surface plot. It reads data from a CSV file, automatically detects column types, and uses the first two numeric columns and the first string column to create the plot. The plot allows users to rotate and explore the data in 3D, adjust colors by subject, filter visible subjects, and sort the data by different columns.

![media/example.png](media/example.png)


---

## Features

- **CSV Input:** Upload a CSV file containing columns: `Test`, `Grade`, `Date`, and `Subject`.
- **Surface Scatter Plot:** Displays test data on an interactive surface plot.
- **Interactive Rotation:** Click and drag to rotate the plot.
- **Custom Colors:** Assign and adjust colors for each subject category.
- **Category Filtering:** Show or hide data points by subject using checkboxes.
- **Sorting:** Sort the plot data by test number, grade, date, or subject (ascending or descending).
- **Dynamic Legend:** Displays a legend showing subject colors for visible data points.

---

## How to Use

1. **Prepare CSV File**  
   The CSV file must include the following columns (case-insensitive):  
   - `Test`: Numeric test number  
   - `Grade`: Numeric grade value  
   - `Date`: Date in YYYYMMDD format (treated as text)  
   - `Subject`: Subject category as text  

2. **Open the Application**  
   Open the `index.html` file in a modern web browser (Chrome, Firefox, Edge, etc.).

3. **Upload CSV File**  
   Click the file input and select your CSV file.

4. **Interact with the Plot**  
   - Rotate the plot by clicking and dragging.  
   - Adjust subject colors using the color pickers.  
   - Use the checkboxes to filter subjects shown in the plot.  
   - Select sorting method from the dropdown menu to reorder data points.

5. **View Legend**  
   The legend below the plot updates dynamically to reflect visible subjects and their colors.

---

## Technical Details

- Built using **HTML**, **CSS**, and **JavaScript**.
- Uses [Plotly.js](https://plotly.com/javascript/) for 3D plotting.
- Parses CSV files with JavaScript’s `FileReader`.
- Supports live updates on filtering, sorting, and color adjustments.

---

## Example CSV Format

```csv
subject,test,grade
Subject1,1,88
Subject1,2,100
Subject2,1,75
Subject2,2,82
Comprehensive,1,65
Comprehensive,2,70
Subject1,3,33
Subject2,3,85
Comprehensive,3,72
```
