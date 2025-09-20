import marimo

__generated_with = "0.9.14"
app = marimo.App(width="medium")


@app.cell
def __():
    import marimo as mo
    return mo,


@app.cell
def __(mo):
    mo.md(
        r"""
        # Sales Data Analysis Example

        This is an example Marimo notebook demonstrating reactive data analysis
        for the Flywheel project. This notebook shows how to:

        - Load and explore data interactively
        - Create reactive visualizations
        - Connect to databases
        - Build interactive dashboards
        """
    ).center()
    return


@app.cell
def __():
    import pandas as pd
    import numpy as np
    import matplotlib.pyplot as plt
    import seaborn as sns
    from datetime import datetime, timedelta

    # Set style for plots
    plt.style.use('default')
    sns.set_palette("husl")
    return datetime, np, pd, plt, sns, timedelta


@app.cell
def __(mo):
    mo.md("## 1. Data Loading")
    return


@app.cell
def __(mo):
    # Interactive file upload
    file_upload = mo.ui.file(
        kind="text",
        filetypes=[".csv", ".xlsx"],
        multiple=False,
        label="Upload your sales data file"
    )

    mo.md("Upload a CSV or Excel file to begin analysis:").center()
    file_upload
    return file_upload,


@app.cell
def __(file_upload, mo, pd):
    # Load data reactively when file is uploaded
    if file_upload.value:
        try:
            file_content = file_upload.value[0]
            if file_content.name.endswith('.csv'):
                df = pd.read_csv(file_content.path)
            else:
                df = pd.read_excel(file_content.path)

            mo.md("✅ **Data loaded successfully!**")
        except Exception as e:
            mo.md(f"❌ **Error loading file:** {str(e)}")
            df = None
    else:
        # Generate sample data for demonstration
        np.random.seed(42)
        dates = pd.date_range('2024-01-01', '2024-09-20', freq='D')

        df = pd.DataFrame({
            'date': np.repeat(dates, 3),
            'product': np.tile(['Product A', 'Product B', 'Product C'], len(dates)),
            'sales': np.random.normal(1000, 300, len(dates) * 3).astype(int),
            'quantity': np.random.poisson(50, len(dates) * 3),
            'region': np.random.choice(['North', 'South', 'East', 'West'], len(dates) * 3)
        })

        mo.md("📊 **Using sample data** (upload a file to use your own data)")

    df if 'df' in locals() and df is not None else None
    return df,


@app.cell
def __(df, mo):
    # Data overview
    if 'df' in locals() and df is not None:
        mo.md("## 2. Data Overview")
    return


@app.cell
def __(df, mo):
    if 'df' in locals() and df is not None:
        # Automatic data summary
        mo.vstack([
            mo.md(f"**Dataset Shape:** {df.shape[0]} rows × {df.shape[1]} columns"),
            mo.md("**Column Information:**"),
            mo.as_html(df.dtypes.to_frame('Data Type')),
            mo.md("**First 10 rows:**"),
            mo.as_html(df.head(10))
        ])
    return


@app.cell
def __(df, mo):
    if 'df' in locals() and df is not None:
        mo.md("## 3. Interactive Analysis")
    return


@app.cell
def __(df, mo):
    # Interactive controls
    if 'df' in locals() and df is not None:
        # Column selectors
        numeric_columns = df.select_dtypes(include=[np.number]).columns.tolist()
        categorical_columns = df.select_dtypes(include=['object']).columns.tolist()

        x_axis = mo.ui.dropdown(
            options=numeric_columns + categorical_columns,
            value=df.columns[0] if len(df.columns) > 0 else None,
            label="X-axis"
        )

        y_axis = mo.ui.dropdown(
            options=numeric_columns,
            value=numeric_columns[0] if numeric_columns else None,
            label="Y-axis"
        )

        chart_type = mo.ui.dropdown(
            options=["scatter", "line", "bar", "histogram"],
            value="scatter",
            label="Chart Type"
        )

        mo.md("**Select visualization parameters:**")
        mo.hstack([x_axis, y_axis, chart_type])
    return categorical_columns, chart_type, numeric_columns, x_axis, y_axis


@app.cell
def __(chart_type, df, mo, plt, x_axis, y_axis):
    # Reactive plotting
    if ('df' in locals() and df is not None and
        x_axis.value and y_axis.value and chart_type.value):

        fig, ax = plt.subplots(figsize=(10, 6))

        if chart_type.value == "scatter":
            ax.scatter(df[x_axis.value], df[y_axis.value], alpha=0.6)
        elif chart_type.value == "line":
            df_sorted = df.sort_values(x_axis.value)
            ax.plot(df_sorted[x_axis.value], df_sorted[y_axis.value])
        elif chart_type.value == "bar":
            if x_axis.value in categorical_columns:
                grouped = df.groupby(x_axis.value)[y_axis.value].mean()
                ax.bar(grouped.index, grouped.values)
            else:
                ax.bar(range(len(df)), df[y_axis.value])
        elif chart_type.value == "histogram":
            ax.hist(df[y_axis.value], bins=30, alpha=0.7)

        ax.set_xlabel(x_axis.value)
        ax.set_ylabel(y_axis.value)
        ax.set_title(f"{chart_type.value.title()} Plot: {x_axis.value} vs {y_axis.value}")
        plt.xticks(rotation=45)
        plt.tight_layout()

        mo.as_html(fig)
    return ax, fig


@app.cell
def __(df, mo):
    if 'df' in locals() and df is not None:
        mo.md("## 4. Summary Statistics")
    return


@app.cell
def __(df, mo, numeric_columns):
    # Summary statistics
    if 'df' in locals() and df is not None and numeric_columns:
        summary_stats = df[numeric_columns].describe()

        mo.vstack([
            mo.md("**Descriptive Statistics:**"),
            mo.as_html(summary_stats),
            mo.md("**Data Quality Check:**"),
            mo.as_html(df.isnull().sum().to_frame('Missing Values'))
        ])
    return summary_stats,


@app.cell
def __(mo):
    mo.md(
        """
        ## 5. Database Connection Example

        This section shows how to connect to the Sharpi Orders database.
        Uncomment and modify the code below to connect to your database:
        """
    )
    return


@app.cell
def __(mo):
    mo.md(
        '''
        ```python
        # Database connection example
        import sqlalchemy as sa

        # Connection string for Sharpi Orders database
        DATABASE_URL = "postgresql://sharpi:sharpi@localhost:5432/sharpi"

        try:
            engine = sa.create_engine(DATABASE_URL)

            # Sample query
            query = """
            SELECT
                DATE(created_at) as order_date,
                COUNT(*) as order_count,
                SUM(total_amount) as total_sales
            FROM orders
            WHERE created_at >= NOW() - INTERVAL '30 days'
            GROUP BY DATE(created_at)
            ORDER BY order_date
            """

            orders_df = pd.read_sql(query, engine)
            print(f"Loaded {len(orders_df)} rows from database")

        except Exception as e:
            print(f"Database connection error: {e}")
        ```
        '''
    )
    return


@app.cell
def __(mo):
    mo.md(
        """
        ## 📚 Next Steps

        - **Customize this notebook** for your specific analysis needs
        - **Add more interactive elements** using `mo.ui` components
        - **Connect to real databases** for live data analysis
        - **Deploy as a web app** using `marimo run notebook-name.py`
        - **Share insights** by exporting to HTML or sharing the `.py` file

        For more examples and documentation, visit: https://docs.marimo.io/
        """
    ).center()
    return


if __name__ == "__main__":
    app.run()