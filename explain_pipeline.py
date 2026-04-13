"""
=============================================================
  CREDIT CARD FRAUD DETECTION — Full Explained Pipeline
  Author: Demo Script for Presentation / Viva
=============================================================

FLOW:
  credit.csv
    ↓ explore_data.py   → Understand data shape, class balance
    ↓ research_data.py  → Feature research (Amount/Income ratio)
    ↓ train_model.py    → Train RandomForest, save model
    ↓ this script       → End-to-end walkthrough with explanations
"""

import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.impute import SimpleImputer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    classification_report,
    accuracy_score,
    roc_auc_score,
    confusion_matrix,
)

# ─────────────────────────────────────────────────────────────
# STEP 1: Load Data
# ─────────────────────────────────────────────────────────────
print("=" * 60)
print("STEP 1 — Loading Dataset")
print("=" * 60)

df = pd.read_csv("credit.csv")

print(f"  Total transactions  : {len(df):,}")
print(f"  Total features      : {df.shape[1]}")
print(f"  Missing values      : {df.isnull().sum().sum()}")
print()

# Show class distribution
fraud_count = df["Outcome"].sum()
legit_count = len(df) - fraud_count
fraud_pct = fraud_count / len(df) * 100

print(f"  Legitimate (0): {legit_count:,}  ({100 - fraud_pct:.1f}%)")
print(f"  Fraudulent  (1): {fraud_count:,}  ({fraud_pct:.1f}%)")
print()
print("  ⚠️  CLASS IMBALANCE EXISTS — fraud is rare.")
print("  This is why we need SMOTE + stratified split.")

# ─────────────────────────────────────────────────────────────
# STEP 2: Preprocessing
# ─────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("STEP 2 — Preprocessing")
print("=" * 60)

# Handle missing values (CustomerAge has nulls)
imputer = SimpleImputer(strategy="median")
df["CustomerAge"] = imputer.fit_transform(df[["CustomerAge"]])
print("  ✅ CustomerAge nulls filled with median age")

# Feature Engineering
df["Amount_Ratio"] = df["Amount"] / df["AverageIncomeExpendicture"]
print("  ✅ Feature engineered: Amount_Ratio = Amount / AvgIncome")
print(f"     → Avg ratio for FRAUD : {df[df['Outcome']==1]['Amount_Ratio'].mean():.2f}")
print(f"     → Avg ratio for LEGIT : {df[df['Outcome']==0]['Amount_Ratio'].mean():.2f}")
print("     → Higher ratio = spending more than income = suspicious!")

# Drop PII columns (privacy + irrelevant to model)
cols_to_drop = ["AcountNumber", "CVV", "Customer_City_Address"]
df = df.drop(columns=[c for c in cols_to_drop if c in df.columns])
print(f"  ✅ Dropped PII columns: {[c for c in cols_to_drop]}")

# Encode categorical columns
categorical_cols = df.select_dtypes(include=["object"]).columns.tolist()
le_dict = {}
for col in categorical_cols:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col].astype(str))
    le_dict[col] = le
print(f"  ✅ Label-encoded categorical columns: {categorical_cols}")

# ─────────────────────────────────────────────────────────────
# STEP 3: Train-Test Split (70-30 with Stratification)
# ─────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("STEP 3 — Train-Test Split (70% Train / 30% Test)")
print("=" * 60)

X = df.drop("Outcome", axis=1)
y = df["Outcome"]

# KEY RULE: test_size=0.3 → 70% train, 30% test
# stratify=y → preserves fraud ratio in BOTH train and test
X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.3,        # 30% goes to test
    random_state=42,      # reproducible results
    stratify=y            # keeps fraud ratio balanced
)

print(f"  Training set   : {len(X_train):,} rows ({len(X_train)/len(X)*100:.0f}%)")
print(f"  Test set       : {len(X_test):,}  rows ({len(X_test)/len(X)*100:.0f}%)")
print()
print(f"  Fraud in training : {y_train.sum():,} ({y_train.mean()*100:.2f}%)")
print(f"  Fraud in testing  : {y_test.sum():,}  ({y_test.mean()*100:.2f}%)")
print()
print("  ✅ Stratification preserved fraud ratio in both splits!")
print()
print("  WHY 70-30?")
print("  → More data in test = more reliable precision/recall estimates")
print("  → Fraud is rare; 30% test ensures enough fraud samples to evaluate")

# ─────────────────────────────────────────────────────────────
# STEP 4: Handle Class Imbalance (SMOTE or class_weight)
# ─────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("STEP 4 — Handling Class Imbalance")
print("=" * 60)

try:
    from imblearn.over_sampling import SMOTE
    print("  Using SMOTE (Synthetic Minority Oversampling)...")
    print("  SMOTE generates synthetic FRAUD samples in training ONLY")
    print("  ⚠️  NEVER apply SMOTE to test data — that's data leakage!")
    smote = SMOTE(random_state=42)
    X_train_res, y_train_res = smote.fit_resample(X_train, y_train)
    print(f"  Before SMOTE → Fraud: {y_train.sum():,}, Legit: {(y_train==0).sum():,}")
    print(f"  After SMOTE  → Fraud: {y_train_res.sum():,}, Legit: {(y_train_res==0).sum():,}")
    use_class_weight = False
except ImportError:
    print("  SMOTE not installed — using class_weight='balanced' instead")
    X_train_res, y_train_res = X_train, y_train
    use_class_weight = True

# ─────────────────────────────────────────────────────────────
# STEP 5: Feature Scaling
# ─────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("STEP 5 — Feature Scaling (StandardScaler)")
print("=" * 60)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train_res)  # fit on TRAIN only
X_test_scaled  = scaler.transform(X_test)           # only transform test

print("  ✅ fit_transform on training data only")
print("  ✅ transform only on test data")
print("  ⚠️  Fitting scaler on test data would cause data leakage!")

# ─────────────────────────────────────────────────────────────
# STEP 6: Train Model
# ─────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("STEP 6 — Training: Random Forest Classifier")
print("=" * 60)

model = RandomForestClassifier(
    n_estimators=100,           # 100 decision trees
    max_depth=None,             # trees grow until leaves are pure
    random_state=42,
    class_weight="balanced" if use_class_weight else None,
    n_jobs=-1                   # use all CPU cores
)

print("  Training 100 decision trees on 70% data...")
model.fit(X_train_res, y_train_res)
print("  ✅ Model trained!")

# Feature Importance
feat_imp = pd.Series(model.feature_importances_, index=X.columns)
top5 = feat_imp.nlargest(5)
print("\n  🔑 Top 5 Most Important Features:")
for feat, score in top5.items():
    bar = "█" * int(score * 100)
    print(f"    {feat:<30} {score:.4f}  {bar}")

# ─────────────────────────────────────────────────────────────
# STEP 7: Evaluate on 30% Test Data
# ─────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("STEP 7 — Evaluation on 30% Held-Out Test Data")
print("=" * 60)

preds = model.predict(X_test)
probs = model.predict_proba(X_test)[:, 1]

acc = accuracy_score(y_test, preds)
auc = roc_auc_score(y_test, probs)
cm  = confusion_matrix(y_test, preds)

print(f"  Accuracy  : {acc*100:.2f}%")
print(f"  ROC-AUC   : {auc:.4f}  (1.0 = perfect, 0.5 = random guess)")
print()
tn, fp, fn, tp = cm.ravel()
print(f"  Confusion Matrix:")
print(f"    True Negatives  (correctly said LEGIT)  : {tn:,}")
print(f"    False Positives (wrongly flagged FRAUD)  : {fp:,}  ← customer annoyed")
print(f"    False Negatives (missed FRAUD)           : {fn:,}  ← bank loses money!")
print(f"    True Positives  (correctly caught FRAUD) : {tp:,}")
print()
print("  Full Classification Report:")
print(classification_report(y_test, preds, target_names=["Legit", "Fraud"]))

# ─────────────────────────────────────────────────────────────
# STEP 8: Real-Time Prediction Demo
# ─────────────────────────────────────────────────────────────
print("=" * 60)
print("STEP 8 — Real-Time Prediction Simulation")
print("=" * 60)

sample = X_test.iloc[:3].copy()
sample_scaled = scaler.transform(sample)
sample_preds = model.predict(sample_scaled)
sample_probs = model.predict_proba(sample_scaled)[:, 1]
actual = y_test.iloc[:3].values

print("  Simulating 3 incoming transactions:\n")
for i in range(3):
    label = "🚨 FRAUD" if sample_preds[i] == 1 else "✅ LEGIT"
    actual_label = "FRAUD" if actual[i] == 1 else "LEGIT"
    print(f"  Transaction {i+1}:")
    print(f"    Fraud Probability  : {sample_probs[i]*100:.1f}%")
    print(f"    Model Prediction   : {label}")
    print(f"    Actual Label       : {actual_label}")
    print()

# ─────────────────────────────────────────────────────────────
# STEP 9: Save Artifacts
# ─────────────────────────────────────────────────────────────
print("=" * 60)
print("STEP 9 — Saving Model Artifacts")
print("=" * 60)

joblib.dump(model,    "best_model.pkl")
joblib.dump(scaler,   "scaler.pkl")
joblib.dump(le_dict,  "label_encoders.pkl")
joblib.dump(imputer,  "age_imputer.pkl")

print("  ✅ best_model.pkl      — RandomForest model")
print("  ✅ scaler.pkl          — StandardScaler (apply before prediction)")
print("  ✅ label_encoders.pkl  — Categorical encoders")
print("  ✅ age_imputer.pkl     — Missing age imputer")
print()
print("  How to use saved model for a new transaction:")
print("""
    model   = joblib.load('best_model.pkl')
    scaler  = joblib.load('scaler.pkl')
    new_tx  = pd.DataFrame([{...transaction features...}])
    result  = model.predict(scaler.transform(new_tx))
    # result → 0 = Legit, 1 = Fraud
""")

print("=" * 60)
print("  ✅ PIPELINE COMPLETE")
print("=" * 60)
