import pandas as pd

# Load the dataset
df = pd.read_csv('credit.csv')

# Basic info
print("Dataset Shape:", df.shape)
print("\nFirst 5 rows:")
print(df.head())
print("\nColumn Names:")
print(df.columns)
print("\nData Types:")
print(df.dtypes)
print("\nMissing Values:")
print(df.isnull().sum())
# Target Class Distribution
print("\nTarget Class (Outcome) Distribution:")
print(df['Outcome'].value_counts())
print("\nTarget Class (Outcome) Distribution (Normalized):")
print(df['Outcome'].value_counts(normalize=True))

# Check for duplicates
print("\nDuplicate Rows:", df.duplicated().sum())
