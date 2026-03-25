# Full Stack Data Analysis Assignment

This project is divided into three sections, covering data analysis, algorithm thinking, and full-stack implementation.

---

## Section A – Data Analysis

In this section, I used a **Jupyter Notebook** to present the data processing workflow and visualizations.

During the analysis, I identified that **BEV_Share is inherently volume-based**, so instead of using a simple average, I applied a **weighted average using Units_Sold**. This provides a more accurate representation of the real trend and avoids distortion from small sample groups.

The notebook includes data cleaning, aggregation, and multiple visualizations to support the analysis.

---

## 🧠 Section B – Algorithm

Due to time and effort constraints, I focused on **understanding and structuring the problem**, and provided a high-level solution approach rather than a full implementation.

The solution outlines key ideas such as:

* breaking the problem into smaller steps
* choosing appropriate data structures
* considering time complexity and edge cases

---

## 🌐 Section C – Full Stack Application

For this section, I built a small full-stack application to analyze mortality rates across time and location.

While exploring the provided CMS data source, I did not find a dataset that directly fit the required structure. Therefore, I used a **mock dataset** to represent facility-level mortality data.

Although the dataset is relatively small, it is sufficient to demonstrate:

* data filtering
* aggregation
* visualization workflow

The dataset is also **easily extendable**, and the system can be further adapted to integrate with a real database in future development.

---

## ⚙️ Tech Stack

* **Backend:** FastAPI, pandas, Uvicorn
* **Frontend:** React, Vite, Recharts

---

## 🚀 Notes

This project focuses on delivering a clear and functional solution, with an emphasis on:

* correct data interpretation
* structured problem-solving
* end-to-end system implementation

The architecture is designed to be simple but extendable for real-world use.
