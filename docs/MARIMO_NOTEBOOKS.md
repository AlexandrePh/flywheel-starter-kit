# Marimo Notebooks Guide

Marimo is the default notebook environment for the Flywheel starter project. It provides a modern, reactive alternative to Jupyter notebooks with better reproducibility and version control support.

## Why Marimo?

- **Reactive execution**: Cells automatically run when their dependencies change
- **Python files**: Notebooks are stored as `.py` files, making them Git-friendly
- **Better reproducibility**: Deterministic execution order
- **Modern UI**: Clean, modern interface with excellent developer experience
- **Easy deployment**: Notebooks can be deployed as web apps

## Setup

### Initial Setup

From the `starter/` directory:

```bash
# Run the setup script
./tools/setup-marimo.sh

# Activate the notebook environment
source venv-notebooks/bin/activate
```

### Manual Setup (Alternative)

```bash
# Create virtual environment
python3 -m venv venv-notebooks
source venv-notebooks/bin/activate

# Install dependencies
pip install -r requirements-notebooks.txt
```

## Basic Usage

### Creating a New Notebook

```bash
# Create and edit a new notebook
marimo edit my-analysis.py

# Or create from template
marimo edit discovery/projects/EXP-YYYY-XXX/notebooks/2024-09-20-data-exploration.py
```

### Running Existing Notebooks

```bash
# Run as an interactive app
marimo run notebook-name.py

# Edit an existing notebook
marimo edit notebook-name.py
```

### Tutorial

```bash
# Start with the interactive tutorial
marimo tutorial intro
```

## Project Structure

### Notebook Locations

- **Project notebooks**: `discovery/projects/EXP-*/notebooks/`
- **Shared utilities**: `tools/notebooks/` (for reusable functions)

### Naming Convention

Use the format: `YYYY-MM-DD-description.py`

Examples:
- `2024-09-20-sales-data-exploration.py`
- `2024-09-20-user-behavior-analysis.py`
- `2024-09-20-model-performance-evaluation.py`

## Best Practices

### 1. Reactive Design

Marimo notebooks are reactive - cells automatically re-run when dependencies change:

```python
import marimo as mo
import pandas as pd

# Define data source
data_file = mo.ui.text(placeholder="Enter CSV file path")

# Load data reactively
if data_file.value:
    df = pd.read_csv(data_file.value)
    mo.md(f"Loaded {len(df)} rows")
```

### 2. Interactive Elements

Use Marimo's UI elements for interactivity:

```python
import marimo as mo

# Sliders, dropdowns, etc.
sample_size = mo.ui.slider(1, 1000, value=100, label="Sample size")
column_select = mo.ui.dropdown(df.columns.tolist(), label="Select column")

# Display the UI
mo.md("Select parameters:").center()
[sample_size, column_select]
```

### 3. Data Analysis Workflow

```python
# 1. Data loading and exploration
import marimo as mo
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# 2. Configure display
mo.md("# Data Analysis Dashboard").center()

# 3. Interactive data loading
file_upload = mo.ui.file(kind="text", filetypes=[".csv"])
if file_upload.value:
    df = pd.read_csv(file_upload.value[0].path)

# 4. Data overview
if 'df' in locals():
    mo.md("## Data Overview")
    mo.stats(df)  # Automatic data summary
```

### 4. Visualization

```python
# Reactive plotting
if 'df' in locals() and column_select.value:
    fig, ax = plt.subplots(figsize=(10, 6))
    df[column_select.value].hist(bins=30, ax=ax)
    ax.set_title(f"Distribution of {column_select.value}")
    mo.as_html(fig)
```

## Database Integration

Connect to the Sharpi Orders database:

```python
import marimo as mo
import pandas as pd
import sqlalchemy as sa

# Database connection
DATABASE_URL = "postgresql://sharpi:sharpi@localhost:5432/sharpi"
engine = sa.create_engine(DATABASE_URL)

# Query selector
query_options = {
    "Recent Orders": "SELECT * FROM orders ORDER BY created_at DESC LIMIT 100",
    "Order Status Summary": "SELECT status, COUNT(*) FROM orders GROUP BY status",
    "Daily Order Volume": """
        SELECT DATE(created_at) as date, COUNT(*) as orders
        FROM orders
        WHERE created_at >= NOW() - INTERVAL '30 days'
        GROUP BY DATE(created_at)
        ORDER BY date
    """
}

query_selector = mo.ui.dropdown(
    list(query_options.keys()),
    value="Recent Orders",
    label="Select Analysis"
)

# Execute query reactively
if query_selector.value:
    query = query_options[query_selector.value]
    df = pd.read_sql(query, engine)
    mo.md(f"**Query Results ({len(df)} rows)**")
    mo.as_html(df.head(20))
```

## Deployment

### As a Web App

```bash
# Run notebook as a web app (read-only)
marimo run notebook-name.py --host 0.0.0.0 --port 8080

# Run with live editing
marimo edit notebook-name.py --host 0.0.0.0 --port 8080
```

### Export Options

```bash
# Export to HTML
marimo export html notebook-name.py -o output.html

# Export to script
marimo export script notebook-name.py -o output.py
```

## Advanced Features

### 1. Custom Components

```python
def data_summary_card(df, title="Data Summary"):
    """Create a reusable data summary component"""
    return mo.vstack([
        mo.md(f"## {title}").center(),
        mo.stats(df),
        mo.md(f"**Shape:** {df.shape[0]} rows × {df.shape[1]} columns"),
        mo.md(f"**Memory Usage:** {df.memory_usage().sum() / 1024**2:.2f} MB")
    ])
```

### 2. State Management

```python
# Use mo.state for complex state management
state = mo.state({
    "current_dataset": None,
    "selected_columns": [],
    "analysis_results": {}
})
```

### 3. Performance Tips

- Use `mo.stop()` to prevent expensive cells from running during development
- Leverage caching for expensive computations
- Use `mo.ui.refresh()` for manual refresh controls

## Troubleshooting

### Common Issues

1. **Environment not activated**: Ensure `source venv-notebooks/bin/activate`
2. **Missing dependencies**: Run `pip install -r requirements-notebooks.txt`
3. **Port conflicts**: Use `marimo edit --port 8081` for different port

### Getting Help

- **Documentation**: https://docs.marimo.io/
- **GitHub**: https://github.com/marimo-team/marimo
- **Discord**: Join the Marimo community

## Examples

See the example notebooks in:
- `discovery/projects/EXP-2024-001-sales-kanban/notebooks/example-marimo-analysis.py`
- `tools/notebooks/marimo-examples/`