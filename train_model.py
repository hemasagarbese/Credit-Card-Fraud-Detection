import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.metrics import classification_report, accuracy_score, roc_auc_score
from sklearn.impute import SimpleImputer
import joblib

# Optional dependencies
try:
    from xgboost import XGBClassifier
    HAS_XGB = True
except ImportError:
    HAS_XGB = False

try:
    from imblearn.over_sampling import SMOTE
    HAS_SMOTE = True
except ImportError:
    HAS_SMOTE = False

# Load the dataset
print("Loading dataset...")
df = pd.read_csv('credit.csv')

# Handle missing values
print("Handling missing values...")
# Impute CustomerAge with median
imputer = SimpleImputer(strategy='median')
df['CustomerAge'] = imputer.fit_transform(df[['CustomerAge']])

# Preprocessing
print("Preprocessing data...")
# Feature Engineering: Calculate Ratio of Amount to AverageIncomeExpendicture
df['Amount_Ratio'] = df['Amount'] / df['AverageIncomeExpendicture']

cols_to_drop = ['AcountNumber', 'CVV', 'Customer_City_Address']
df = df.drop(columns=[c for c in cols_to_drop if c in df.columns])

# Handling Categorical columns
categorical_cols = df.select_dtypes(include=['object']).columns
le_dict = {}

for col in categorical_cols:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col].astype(str)) # Ensure string type for encoding
    le_dict[col] = le

# Split features and target
X = df.drop('Outcome', axis=1)
y = df['Outcome']

# Train-Test Split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# Handle Class Imbalance
if HAS_SMOTE:
    print("Handling class imbalance with SMOTE...")
    smote = SMOTE(random_state=42)
    X_train_res, y_train_res = smote.fit_resample(X_train, y_train)
else:
    print("SMOTE not available, using class_weight='balanced' for models.")
    X_train_res, y_train_res = X_train, y_train

# Scale features
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train_res)
X_test_scaled = scaler.transform(X_test)

# Model definitions
models = {
    "Random Forest": RandomForestClassifier(random_state=42, n_estimators=100, class_weight='balanced' if not HAS_SMOTE else None)
}

results = {}

# Training and Evaluation
print("\nStarting model training and evaluation...")
for name, model in models.items():
    print(f"\n--- {name} ---")
    
    model.fit(X_train_res, y_train_res)
    preds = model.predict(X_test)
    probs = model.predict_proba(X_test)[:, 1]
        
    acc = accuracy_score(y_test, preds)
    auc = roc_auc_score(y_test, probs)
    print(f"Accuracy: {acc:.4f}")
    print(f"ROC-AUC: {auc:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, preds))
    
    results[name] = {"Accuracy": acc, "ROC-AUC": auc, "Model": model}

# Find the best model (only one now)
best_model_name = "Random Forest"
print(f"\nBest Model: {best_model_name}")

# Save
print("Saving best model and artifacts...")
joblib.dump(results[best_model_name]["Model"], 'best_model.pkl')
for name, res in results.items():
    safe_name = name.lower().replace(" ", "_")
    joblib.dump(res["Model"], f'model_{safe_name}.pkl')
joblib.dump(scaler, 'scaler.pkl')
joblib.dump(le_dict, 'label_encoders.pkl')
joblib.dump(imputer, 'age_imputer.pkl')

print("\nProject completion script finished successfully.")
