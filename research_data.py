import pandas as pd
import numpy as np

def research():
    try:
        df = pd.read_csv('credit.csv')
        print("Columns:", df.columns.tolist())
        print("\nFirst 5 rows:")
        print(df.head())
        
        # Calculate ratio
        df['Ratio'] = df['Amount'] / df['AverageIncomeExpendicture']
        
        print("\nRatio Statistics:")
        print(df['Ratio'].describe())
        
        print("\nOutcome Distribution:")
        print(df['Outcome'].value_counts())
        
        print("\nAverage Ratio by Outcome:")
        print(df.groupby('Outcome')['Ratio'].mean())
        
        # Check for 10x spikes
        spikes = df[df['Ratio'] >= 10]
        print(f"\nNumber of transactions >= 10x average: {len(spikes)}")
        print("Outcome distribution for 10x spikes:")
        print(spikes['Outcome'].value_counts())
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    research()
