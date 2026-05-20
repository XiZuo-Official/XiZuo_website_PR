# Machine Learning Industrial Workflow

Problem definition - Data collection - Data cleaning - Feature engineering - Dataset split - Modeling - Training - Model evaluation - Hyperparameter tuning - Deployment and monitoring

# Data Cleaning / Preprocessing
### 1. Finding Missing Values
- Query at table level
    ```python
    df.info() # table overview
    df.isna().any().any() # whether the whole table has missing values: BOOL
    np.where(df.isna()) # locate exact coordinates of missing values (for very sparse missingness)
    df.isna().corr() # Pearson correlation matrix of missingness across features
    ```
- Query by column
    ```python
    df.isna().any() # whether each column has missing values
    df.loc[:, df.isna().any()]# columns with missing values
    df.isna().sum() # number of missing values per column
    df.isna().mean() # missing ratio per column
    ```
- Query by row
    ```python
    df.isna().any(axis=1) # whether each row has missing values
    df[df.isna().any(axis=1)] # rows with missing values
    df.isna().sum(axis=1) # number of missing values per row
    df.isna().mean(axis=1) # missing ratio per row
    ```

- Check special placeholders
    ```python
    df.isin([0, "Unknown", ""]).any().any() # whether placeholders appear in full table
    df.isin([0, "Unknown", ""]).any() # which columns contain placeholders
    df.isin([0, "Unknown", ""]).any(axis=1) # which rows contain placeholders
    df[df.isin([0, "Unknown", ""]).any(axis=1)] # rows with placeholders
    df.loc[:, df.isin([0, "Unknown", ""]).any()] # columns with placeholders
    df.isin([0, "Unknown", ""]) # boolean table with same shape
    ``` 
- Time-series missing value query
    ```python
    df[df['price'].isna()] # full rows where price is missing; inspect date continuity
    df['price'].isna().astype(int) # 1/0 marker for missing price in each row (date index required)
    df.loc[:, ['date', 'price']].assign(miss=df['price'].isna().astype(int)) # same as above when index is not date
    df['price'].isna().resample('M').sum() # monthly missing count for price (date index required)
    ```
- Other tricks
    ```python
    import numpy as np
    import pandas as pd
    df.shape # dataset shape
    df.shape[0] # number of rows (sample size)
    df.shape[1] # number of columns (feature count)
    np.unique(df) # non-duplicate values in the table
    len(np.unique(df)) # number of unique values
    ```

### 2. Missing Value Handling
- **Deletion**
    - Useful when missing ratio is small and missingness is random
    - Can easily break time-series structure
    ```python
    df.dropna() # drop rows with any missing value
    df.dropna(axis=1) # drop columns with any missing value
    ```
- **Default-value imputation**
    - For categorical features, use business-meaningful values like Unknown
    - For time-series missing numerical values, often avoid hard filling
    ```python
    df['gender'] = df['gender'].fillna('Male')

    df = df.fillna({
    'income': 0,
    'gender': 'Unknown'
    }) # fill multiple columns by dict
    ``` 
- **Statistical imputation**
    ```python
    df['income'] = df['income'].fillna(df['income'].mean()) # mean imputation
    df['income'] = df['income'].fillna(df['income'].median()) # median imputation
    df['gender'] = df['gender'].fillna(df['gender'].mode()[0]) # mode imputation, [0] takes the first mode

    df = df.fillna({
        'income': df['income'].median(),
        'age': df['age'].median(),
        'gender': df['gender'].mode()[0]
    }) # fill multiple columns at once
    ```
    - Mode: suitable for categorical features with few classes and dominant category
    - Median: suitable for skewed numeric features; tends to shrink variance
    - Mean: suitable for near-symmetric numeric features with few outliers; also shrinks variance

- **Missing indicator variable**
    - Steps:
        - 1. Create an indicator variable as a new feature to mark missingness (BOOL).
        - 2. Impute the original feature.
        - 3. Use both the imputed **original feature** and the **indicator variable** for modeling.

    - Suitable for non-random missingness, e.g., respondents hiding assets
    - Can introduce noise when data are MCAR
    - For categorical columns, Unknown is often used instead of an indicator
    ```python
    df['income_missing'] = df['income'].isna().astype(int) # create indicator
    df['income'] = df['income'].fillna(df['income'].median()) 
    ```
- **Group-wise imputation**
    ```python
    df['salary'] = (
        df.groupby('industry')['salary'] # group data by industry, then take salary within each group
        .transform(lambda x: x.fillna(x.median())) # transform each group and keep same length
    ) # x in lambda is the salary series of each group
    ```
    - Suitable when group differences are obvious
    - Not suitable when groups are too small or grouping key itself is missing

- **Interpolation**
    ```python
    df['price'].interpolate() # linear interpolation
    df['price'].ffill() # forward fill
    df['price'].bfill() # backward fill
    df['price'].interpolate(method='time') # time interpolation, requires ordered time index
    ```
- **Polynomial interpolation**
    - Principle: there exists a polynomial of degree n-1 passing through n points
    - Degree 1 equals linear interpolation between two points
    - Prone to Runge phenomenon: high-order curves oscillate heavily
    - A single point can affect the whole curve globally
    ```python
    df['price'].interpolate(method='polynomial', order=2) # order = polynomial degree
    ```
- **Spline interpolation**

    - Steps:
        - 1. Stitch several polynomials into a smooth curve
        - 2. Given degree n, use nearest n+1 points and split into n segments
        - 3. Ensure equal value and continuous 1st to (n-1)-th derivatives at junctions
        - 4. Solve the equation system to obtain those polynomials

    - Suitable for time-series with smooth continuous changes, sparse missing points, nonlinearity, and trend focus.
    - Not suitable for long missing intervals, structural breaks (policy/crisis), jump variables, tail-risk regimes, or unordered data.

    - **Why cubic spline is widely used in industry**
        - Cubic spline means third-order spline interpolation
        - It keeps value, first derivative, and second derivative continuous
        - First-derivative continuity avoids corners; second-derivative continuity makes curvature natural
        - Higher order can be smoother but more noise-sensitive and numerically unstable
        - Cubic polynomial has stronger locality and is less affected by far-away points
    ```python
    # pandas
    df['price'].interpolate(method='spline', order=3)  
    ```
    ```python
    # scipy low-level
    from scipy.interpolate import CubicSpline
    x = df.index.astype('int64') # index must be numeric
    y = df['price'] # target feature to impute

    cs = CubicSpline(x[~y.isna()], y.dropna()) # cs = CubicSpline(x_known, y_known)
    df.loc[y.isna(), 'price'] = cs(x[y.isna()]) # fill missing rows with spline output
    ```
- **Model-based imputation**
    - Methods include linear regression, KNN, decision tree, random forest, LightGBM, GBDT, deep learning, etc.
    - In industry, random forest + missing indicator is commonly used.
    - Suitable when variables are strongly related and features are many/nonlinear.

    ```python
    # example: random-forest imputation
    # this sample has data leakage: train data used for imputation may overlap future test set
    # in practice, imputation training samples should align with downstream model split
    from sklearn.ensemble import RandomForestRegressor

    target = 'price'
    features = ['volume', 'market_return', 'volatility', 'industry_code']

    train_df = df[df[target].notna()]
    pred_df  = df[df[target].isna()]

    rf = RandomForestRegressor(
        n_estimators=300,
        max_depth=10,
        random_state=42
    )

    rf.fit(train_df[features], train_df[target])

    df.loc[df[target].isna(), target] = rf.predict(pred_df[features])
    ```
### 3. Detecting Outliers
- **Descriptive statistics**
    ```python
    df.describe()
    ```
    - Check whether min/max are implausible
    - Check whether std is too large
    - Check whether mean and median differ greatly

- **Distribution visualization**

    - **Histogram**
        ```python
    import numpy as np
    np.log1p(df['price']).hist(bins=50)
        ```
        - Check overall shape: normal or skewed
        - Whether it is long-tail or heavy-tail; outliers often appear in tails.
            > A long tail usually means the right side stretches far; mean $>>$ median
            > A heavy tail means extreme values occur more frequently
            > Multiplicative accumulation effect, resource imbalance, and rare events can cause it
            > Mean/variance become unstable, gradients become unstable, and models over-focus on extreme samples
        - Whether it is sharply peaked
            > Placeholders, lower-bound truncation (values below threshold set to 0), business rules (e.g., free transactions)
            > Discontinuous distribution leads to fake signals and distorted mean/variance
        - Whether it is multimodal
            > Mixed populations or mechanisms (mixture distributions)
            > Model cannot learn one consistent rule; mean loses representativeness
    <div style="text-align:center;">            
    <img src="pic/Hist.png" width="70%">
    </div>
   
    - **Log-scale histogram**
        ```python
    import numpy as np
    np.log1p(df['price']).hist(bins=50)
        ```
        - Monetary amount / volume data are often long-tailed; use $\log(1+x)$ transform.
        - If data look more normal after log transform, original data were long-tailed.
        - If isolated extreme points remain after log transform, true extreme anomalies may exist.

    - **Box plot**
        ```python
    import matplotlib.pyplot as plt
    df.boxplot(column='price')
    plt.show()
        ```
        - $Q1$: 25th percentile  
            $Q3$: 75th percentile  
            $IQR = Q3 - Q1$

        - Outlier definition:
        \[x < Q1 - 1.5 \times IQR \quad \text{or} \quad x > Q3 + 1.5 \times IQR\]

        <div style="text-align:center;">
        <img src="pic/Box_Plot.png" width="50%">
        </div>

        - Center line in box: median
          Top/bottom of box: $Q1 / Q3$
          Upper/lower whiskers: range within $1.5\times IQR$
          Points outside whiskers: outliers

        - Good for medium sample size and fast univariate scan; no normality assumption needed.
          Not ideal for extremely long-tailed data (too many flagged points).

        - Manual outlier filtering via box-plot rule
            ```python
    Q1 = df['price'].quantile(0.25)
    Q3 = df['price'].quantile(0.75)
    IQR = Q3 - Q1

    lower = Q1 - 1.5 * IQR
    upper = Q3 + 1.5 * IQR

    outliers = df[(df['price'] < lower) | (df['price'] > upper)]
            ```

    - **$Q-Q$ Plot**
        - Compares sample distribution with a theoretical distribution (usually normal)
        - X-axis: theoretical quantiles
        Y-axis: sample quantiles
        - Similar at each percentile -> similar distributions
        Large difference in tails -> different tail behavior
        <div style="text-align:center;">
        <img src="pic/QQ.png" width="70%">
        </div>
   
- **Z-score Method**
    - Z-score (standard score) measures how far a point is from the mean in standard-deviation units.

    \[z = \frac{x - \mu}{\sigma}\]

    - \(x\): sample value  
    \(\mu\): sample mean  
     \(\sigma\): sample standard deviation

    - When \(|z| > 2\), it is a potential outlier.
      When \(|z| > 3\), it is a strong outlier.
      In a normal distribution, about 99.7% points lie within $\pm3\sigma$.

    - Z-score is suitable for near-normal data; not suitable for skewed, long-tail, heavy-tail, or multimodal data.
    It is sensitive to outliers themselves, since mean/std are easily pulled; unstable on small samples.

- **MAD (Median Absolute Deviation) Method**
    - MAD is a robust dispersion measure against outliers.
    Unlike standard deviation, MAD uses median as center and is less affected by extremes.
        - 1. Compute absolute deviation from median for each sample  
        \[|x_i - \text{median}|\]
        - 2. Take median of absolute deviations  
        \[\text{MAD} = \text{median}(|x_i - \text{median}|)\]
        - MAD indicates how far a typical point is from median

    - MAD Robust Z-Score
        - Under normality, $MAD = \Phi^{-1}(0.75) = 0.6745 \sigma$.
          To align with standard deviation scale ($3\sigma$ rule), MAD is usually rescaled:

        \[z_{robust} = \frac{x - \text{median}}{1.4826 \times \text{MAD}}\]
        - 1.4826 is the normal-consistency factor, making MAD comparable to std.
          Common thresholds: \(|z_{robust}| > 3\) or \(> 3.5\)

    - MAD does not rely on normality assumptions; suitable for long-tail/heavy-tail data with many outliers,
      such as financial prices, transaction amounts, and user behavior data.
      Its median-centered criterion is robust and less “contaminated” by outliers.

### 4. Outlier Treatment
- **Deletion**
    - Directly remove clearly erroneous records

- **Winsorization**
    - Replace values beyond percentile cutoffs (e.g., two-sided 1%) with boundary values while keeping samples
        ```python
    df["income"] = df["income"].clip(
        lower=df["income"].quantile(0.01),
        upper=df["income"].quantile(0.99)
    )
        ```
- **Add indicator variable**
    - Mark extreme values and use “is extreme” as an additional feature
        ```python
    df["is_high_income"] = (df["income"] > threshold).astype(int)
        ```
- **Nonlinear transform**
    > Nonlinear transforms compress outlier impact on models. Goal: reduce leverage of extreme values, improve skew/long-tail behavior, and increase stability.

    - **Log transform**
        - Suitable for right-skewed and long-tailed data, e.g., amounts/income/volume/counts
        Data must be non-negative
        ```python
    import numpy as np
    df["x_log"] = np.log(df["x"])
    df["x_log1p"] = np.log1p(df["x"]) # safe when x contains 0
        ```
    - **Square-root transform**
        - Suitable for mild to moderate right skew and count-like data; milder than $\log$
        Data must be non-negative
        ```python
    import numpy as np
    df['x_sqrt'] = np.sqrt(df['x'])
    df['x_sqrt'] = np.sqrt(df['x'] + 1e-6) # safe near 0
        ```
    - **Box-Cox Transform**
        - Parameterized power transform that compresses large values; different \(\lambda\) gives different compression. Equivalent to $\log$ when \(\lambda = 0\).
        - Principle: choose \(\lambda\) so transformed data are closer to normal.
            > Target: $x^{(\lambda)} \sim \mathcal{N}(\mu, \sigma^2)$, estimate \(\lambda\) by MLE under normality
            > $$ \ell (\lambda) = -\frac{n}{2} \log{\hat{\sigma}^2_\lambda} + (\lambda - 1)\sum_{i=1}^{n} \log{x_i}$$
            
        - Interpretability decreases after transform
        - Input must be strictly positive; transform:
            $$ x^{(\lambda)} =
            \begin{cases}
            \dfrac{x^\lambda - 1}{\lambda}, & \lambda \neq 0 \\
            \log(x), & \lambda = 0
            \end{cases}$$
        - scipy code
            ```python
    from scipy.stats import boxcox

    amount_bc, lambda_hat = boxcox(df['amount']) # Box-Cox transform
    df['amount_boxcox'] = amount_bc # save result
    print("Optimal lambda:", lambda_hat)
            ```
        - sklearn code
            ```python
    from sklearn.preprocessing import PowerTransformer

    pt = PowerTransformer(method='box-cox', standardize=True)

    df['amount_boxcox'] = pt.fit_transform(df[['amount']])
            ```
    - **Yeo–Johnson Transform**
        - Also a power transform for skew/long-tail/outlier impact
        - Allows zero and negative values
        - For \(x \ge 0\):
        \[x^{(\lambda)} =
        \begin{cases}
        \frac{(x+1)^\lambda - 1}{\lambda}, & \lambda \neq 0 \\
        \log(x+1), & \lambda = 0
        \end{cases}\]
          For \(x < 0\):
        \[x^{(\lambda)} =
        \begin{cases}
        -\frac{(1-x)^{2-\lambda} - 1}{2-\lambda}, & \lambda \neq 2 \\
        -\log(1-x), & \lambda = 2
        \end{cases}\]
            > \(x+1\) allows x=0 and smooth transition at \(\lambda=0\). Subtracting 1 anchors the transform so \(\lambda=1\) is identity-like.
        - Suitable for skewed data, long tails, outlier leverage in linear models, and normality violations
        - scipy code
            ```python
    from scipy.stats import yeojohnson
    amount_yj, lambda_hat = yeojohnson(df['amount']) 

    df['amount_yeojohnson'] = amount_yj
    print("Optimal lambda:", lambda_hat)
            ```
        - sklearn code
            ```python
    from sklearn.preprocessing import PowerTransformer

    pt = PowerTransformer(method="yeo-johnson", standardize=False)
    X_train_yj = pt.fit_transform(X_train[["x"]])
    X_test_yj  = pt.transform(X_test[["x"]])
            ```

### 5. Standardization
- Definition
    - Standardization transforms features to **mean 0, std 1**, usually via **Z-score standardization**:
        > Standardization is linear; it does not change distribution shape.

    \[x_{\text{std}} = \frac{x - \mu}{\sigma}\]

        - $\mu$: sample mean
        $\sigma$: sample standard deviation

- Standardize full feature set
    ```python
    # avoid data leakage: fit on train, transform on test
    from sklearn.preprocessing import StandardScaler

    scaler = StandardScaler()

    # X_train: all numeric columns
    X_train_std = scaler.fit_transform(X_train) 
    X_test_std  = scaler.transform(X_test)
    ```
- Standardize selected columns
    ```python
    from sklearn.preprocessing import StandardScaler

    cols_to_scale = ["age", "income"]
    scaler = StandardScaler()
    
    # use copies for in-place assignment
    X_train_std = X_train.copy()
    X_test_std  = X_test.copy()

    X_train_std[cols_to_scale] = scaler.fit_transform(X_train[cols_to_scale])
    X_test_std[cols_to_scale]  = scaler.transform(X_test[cols_to_scale])
    ```


- Why standardization helps
    - Remove unit-scale effects so large-scale features do not dominate
    - Make distances/comparisons meaningful for distance/dot-product models
    - Speed up convergence and improve optimization stability
        > In gradient descent, scale mismatch causes different gradient magnitudes: $\frac{\partial L}{\partial w_j} = x_j (\hat{y} - y)$
    - Fair regularization across features under L1/L2
        > Regularization penalizes weights; small-scale features naturally need larger coefficients
- Applicable model families

    | Modeling mechanism | Models | Why standardization is needed |
    |---------|----------|------------------|
    | Distance-based | KNN, K-means, hierarchical clustering | Distance must be comparable; otherwise large-scale features dominate |
    | Dot-product-based | SVM, PCA, linear models | Dot products are scale-sensitive; directions get distorted |
    | Gradient-based optimization | Linear, Logistic, neural networks | Inconsistent gradient scale slows/unstabilizes convergence |
    | Regularization term | Ridge, Lasso, Elastic Net | L1/L2 penalty becomes unfair across scales |
- Why tree models do not need standardization:
   - Trees do not rely on units, distances, dot products, or gradient scale. They rely on ordering and split thresholds. Standardization preserves ordering, so split quality (IG/Gini/MSE reduction) is unchanged.

### 6. Normalization

- Definition
    - Normalization maps features linearly into a fixed range (usually $[0, 1]$), typically via **Min-Max normalization**:

    \[x_{\text{norm}} = \frac{x - x_{\min}}{x_{\max} - x_{\min}}\]

        - $x_{\max} / x_{\min}$: max / min of sample

- Normalize full feature set
    ```python
    from sklearn.preprocessing import MinMaxScaler

    scaler = MinMaxScaler() 

    X_train_norm = scaler.fit_transform(X_train)
    X_test_norm  = scaler.transform(X_test)
    ```

- Normalize selected columns
    ```python
    from sklearn.preprocessing import MinMaxScaler

    cols_to_scale = ["age", "income"]  
    scaler = MinMaxScaler()

    X_train_norm = X_train.copy()
    X_test_norm  = X_test.copy()

    X_train_norm[cols_to_scale] = scaler.fit_transform(X_train[cols_to_scale])
    X_test_norm[cols_to_scale]  = scaler.transform(X_test[cols_to_scale])
    ```

- Why normalization helps
    - Align value ranges across features with different units
    - Prevent overly large numeric values and improve numerical stability
    - Useful for naturally bounded features (ratios, probabilities, pixels)
    - Helpful for distance-based models when features share comparable semantic scales
        > Normalization does not remove skewness; it only rescales linearly

- Applicable model families
    | Modeling mechanism | Models | Why normalization is needed |
    |---------|------|------------------|
    | Distance-based | KNN, K-means | Distances are directly affected by feature ranges |
    | Neural nets + bounded activations | NN (Sigmoid / Tanh) | Inputs stay in sensitive activation ranges |
    | Image data | CNN | Pixel values have natural bounds |
    | Naturally bounded features | ratios, probabilities | Preserve interval semantics |

- Limitations
    - Extremely sensitive to outliers: extreme values compress the rest
    - Does not change distribution shape: skewness/multimodality remains
    - Unstable across datasets: test values can exceed [0,1] if outside train range

- Why tree models do not need normalization:
    - Trees depend only on ordering and split thresholds
    - Normalization is monotonic linear mapping and does not change sample order
    - Left/right split subsets remain identical; IG/Gini/MSE reduction remains unchanged

# Decision Trees
### 1. Information Theory

- **Self-information**
    - If event probability is $p(x)$, self-information is:
        $$
        I(x) = - \log_2 p(x)
        $$
    <div style="text-align:center;">
    <img src="pic/Info.png" width="40%">
    </div>

       - Information measures how much an event breaks prior expectation
       - **Lower-probability events carry more information**
       - In coding, rarer events require longer code lengths. Under optimal coding, equiprobable events with probabilities $\frac{1}{2}, \frac{1}{4},\frac{1}{8}$ need 1, 2, 3 bits respectively
    <br>
- **Entropy**

    - Entropy measures uncertainty. More uncertainty -> higher entropy
    - For a discrete random variable $Y$ with classes and probabilities $p_1, p_2, ..., p_k$, entropy is:
        \[H(Y) = - \sum_{i=1}^{k} p_i \log_2 p_i\]
      i.e., average information:
        $$H(Y) = \mathbb{E}[-\log_2 p(Y)]$$
    - For continuous random variables, differential entropy is:

        $$
        H(Y) = - \int_{-\infty}^{\infty} f(y) \log f(y)\, dx
        $$
        - Differential entropy uses base $e$, so unit is nat (not bit)

    - If one class has probability 1, uncertainty is zero and entropy is 0
    - In multiclass setting, entropy is maximized by uniform distribution: $H_{\max} = \log_2 k$

- **Conditional entropy**
    - Let $X$ be a feature and $Y$ the target. $H(Y|X)$ is residual uncertainty of $Y$ given $X$.
    - Computed as weighted average entropy over all $X$ states:
    \[H(Y \mid X) = \sum_{x} p(x)\, H(Y \mid X=x)\] 
      where:
    \[H(Y \mid X=x) = -\sum_{y} p(y \mid x)\log p(y \mid x)\]

- **Information gain**
    - Measures uncertainty reduction by a feature (mutual information)
    - Formula: original entropy minus conditional entropy
        \[
        IG(Y, X) = H(Y) - H(Y\mid X)
        \]
        - $X$ is feature, $Y$ is target
        - Larger \(IG\) means stronger explanatory power of \(X\) for \(Y\)
        - \(IG=0\) means \(X\) provides no information about \(Y\) (independence)

- **Gini index**
    - Measures impurity of a dataset
    - Can be interpreted as probability that two randomly drawn samples have different classes:
    $$
    Gini = 1 - \sum_{i=1}^{k} p_i^2
    $$
    - Gini = 0 means pure set; under uniform class distribution Gini is maximal

### 2. ID3 Decision Tree
- A classification algorithm. Core idea: split data to make nodes purer and labels more certain. Split quality uses information gain; larger IG is better.

- ID3 procedure:
    - 1. Compute dataset entropy
    - 2. Compute conditional entropy for each feature split
    - 3. Compute IG = entropy - conditional entropy for each feature, pick max IG
    - 4. Repeat recursively until no feature remains / entropy is 0 / sample count is 0

- Limitations of ID3:
    - Features with many categories tend to get larger information gain
    - Handles discrete features only
    - Prone to overfitting; no pruning in original form
        > Why ID3 overfits:
        >   1. Tree grows too deep until near-pure leaves
        >   2. Greedy information-gain split gives local optimum
        >   3. Greedy criterion does not evaluate generalization
        >   4. Bias toward high-cardinality features (e.g., User_ID) can memorize data directly

### 3. C4.5 Decision Tree
- Same core idea as ID3, but uses gain ratio to mitigate high-cardinality feature bias.

- C4.5 procedure:
    - 1. Compute dataset entropy
    - 2. Compute conditional entropy of each feature split
    - 3. Compute information gain
    - 4. Compute split information
    - 5. Compute gain ratio and split by maximum value
    - 6. Repeat recursively until stopping conditions are met
    - 7. Prune

- Gain ratio:
    - Information gain divided by feature entropy:
    \[
    GainRatio(D,A)=\frac{IG(D,A)}{H_A(D)}
    \]
        - D: dataset
        - A: splitting feature
        - $H_A(D)$: split information (feature entropy under empirical distribution in D)
            > Equivalent to entropy $H(X)$ in information theory, but empirical on D rather than true distribution

- Limitations of C4.5:
    - Greedy local optimum
    - Computationally heavier
    - Trees may still be deep and noise-sensitive

### 4. CART Decision Tree
- CART repeatedly performs binary splits to make child nodes purer/more stable.
- CART handles both classification and regression.
  For classification, use Gini-based split; choose minimum Gini.
  For regression, use MSE/SSE-based split; choose minimum loss.

- CART procedure:
    - 1. Traverse all features and enumerate all possible binary splits
    - 2. Compute Gini or MSE for each split
    - 3. Select best split node
    - 4. Stop if stopping rule is met; otherwise build subtrees recursively
    - 5. Cost-complexity pruning

- **CART Classification Tree:**
    - For discrete features:
        - 1. Enumerate all binary partitions; with $k$ categories there are $2^{k-1}-1$ partitions
        - 2. Compute weighted split Gini:
            \[Gini_{split}(X_j, t) = \frac{|D_L|}{|D|} Gini(D_L) + \frac{|D_R|}{|D|} Gini(D_R)\]
            > $\frac{|D_L|}{|D|}, \frac{|D_R|}{|D|}$ are left/right sample ratios
            > $Gini(D_L), Gini(D_R)$ are child-node impurities
            > Feature only defines split; impurity is computed on node sample labels
        - 3. Pick split with minimum Gini

    - For continuous features:
        - 1. Sort values ascending
        - 2. Use midpoints of adjacent distinct values as candidate thresholds
        - 3. Compute weighted split Gini for each threshold
        - 4. Pick minimum Gini threshold

- **CART Regression Tree:**
    - Regression tree predicts continuous targets by partitioning feature space and assigning a constant to each region.
        - 1. Enumerate candidate split points on all features
        - 2. Compute split loss:
            \[Loss_{split}(X_j, t) = Loss(D_L) + Loss(D_R)\]
            > $Loss(D_L), Loss(D_R)$ are regression losses of child nodes
            > Often measured by SSE:
            >    \[SSE(D)=\sum_{i\in D}\left(y_i-\bar{y}_D\right)^2\]
            > Feature only controls partition; loss is computed from node samples
        - 3. Choose split with minimum SSE

    - Prediction at leaf:
        - Output mean target value of the leaf node:
            \[\hat{y}(x)=\bar{y}_{D_{\text{leaf}}}\]
            > CART regression typically uses SSE (sum), so no extra weighting by child sample size is needed. If using MSE, weighting is required.
### 5. Pruning
- Core goal: reduce overfitting and improve generalization.

- **Pre-pruning / Early stopping**
    - Stop tree growth during training by checking gain before each split.
    - Common controls:
        -   max_depth
        -   min_samples_split
        -   min_samples_leaf
        -   min_gain / min_impurity_decrease

    - Example
        ```python
    from sklearn.tree import DecisionTreeClassifier
    tree = DecisionTreeClassifier(
        max_depth=5,
        min_samples_split=30,
        min_samples_leaf=10,
        min_impurity_decrease=1e-4,
        max_leaf_nodes=50,
        random_state=42
    )
    tree.fit(X_train, y_train)
        ```

- **Post-pruning**
    - Grow a full tree first, then check subtrees bottom-up. If keeping a subtree yields larger error than replacing it, prune it.

- **Pessimistic Error Pruning**
    - Used in C4.5 post-pruning. Training error is $\frac{e}{n}$; pessimistic estimate inflates it to $\frac{e+0.5}{n}$, penalizing small-sample leaves likely to overfit.
    - It evaluates using training data only, using statistical correction to estimate future error.
    - Rationale:
        - 1. In a leaf, each prediction is correct/incorrect, so error count follows binomial $E \sim Bino(n,p)$.
        - 2. Point estimate $\hat{p}=\frac{e}{n}$ is optimistic. Use an upper confidence bound $e_{up}$ such that $P(E \leqslant e_{up}) = 1 - \alpha$.
        - 3. With large sample (np>5 and nq>5), binomial approximates normal: $E \approx N(np,npq)$.
        - 4. Standardization:
        $$Z = \frac{E - np}{\sqrt{npq}} \approx N(0,1)$$ 
        - 5. Normal is continuous while binomial is discrete; use continuity correction:
        $$P(E \leqslant e_{up}) = P(X \leqslant e_{up} + 0.5)$$
        - 6. Therefore C4.5’s $\frac{e+0.5}{n}$ is a conservative future-error estimate based on normal approximation + continuity correction.

- **Cost-Complexity Pruning**
    - Used in CART post-pruning. Build maximal tree first, then generate nested subtrees and select the best by validation/cross-validation.
    - Criterion is cost complexity $R_\alpha(T)$, i.e., empirical risk with regularization.

    - Procedure:
        - 1. Build maximal tree
        - 2. For each internal node, compute pre/post-pruning empirical risk and leaf count
        - 3. Compute critical penalty coefficient for each node, prune the node with smallest $\alpha_t$
        - 4. Repeat on new tree via weakest-link strategy to get nested subtree sequence
        - 5. Choose subtree with minimum CV error
        
    - CART objective for pruning:
    \[
    R_\alpha(T) = R(T) + \alpha |T|
    \]
        - $R(T)$ is empirical risk. For classification usually error rate (sometimes Gini/cross-entropy); for regression usually SSE.
        - $|T|$ is number of leaves, used as complexity penalty

    - Critical penalty coefficient
        \[
        \alpha_t = \frac{R(t)-R(T_t)}{|T_t|-1}
        \]
        - Numerator \(R(t)-R(T_t)\): increase in empirical risk if subtree is replaced by one leaf
        - Denominator \(|T_t|-1\): number of leaves removed by pruning
        - So \(\alpha_t\) is error increase cost per one removed leaf
        - If chosen $\alpha$ is below this threshold, penalty is weak and keeping subtree is better

# Mathematics
### 1. Law of Large Numbers (LLN)
- The law of large numbers says that in **independent repeated experiments**, as the number of trials becomes large enough, the observed **frequency** of an event approaches its theoretical **probability**, and the **sample mean** approaches the true **expected value**.
- Weak LLN: for an **iid** sequence, the sample mean converges in probability to the expectation. The probability of a large deviation goes to almost zero, although not every sample path must converge.
- Strong LLN: the sample mean converges almost surely to the expectation.
- Bernoulli LLN: the weak LLN holds for 0-1 Bernoulli variables.
- Chebyshev LLN: under iid assumptions, if expectation and variance exist, the LLN holds.
- Khinchin LLN: under iid assumptions, existence of expectation is enough for the LLN.
- Kolmogorov strong LLN: for independent variables, if mean and variance conditions are satisfied, the strong LLN holds.

### Central Limit Theorem
- Under iid assumptions, when sample size is large enough, the mean of random variables is approximately normally distributed regardless of the original single-variable distribution.
- Chebyshev's inequality explains how variance controls the probability that a distribution deviates from its mean.
- Basic CLT assumptions: iid, finite mean, finite variance.
- More general CLT versions require independence and higher-order moment conditions, such as controlled fourth moment / kurtosis, so the tail is not too heavy and extreme values do not dominate.

### Maximum Likelihood Estimation (MLE)
- MLE infers population distribution parameters from samples. The core idea is to find parameters that maximize the likelihood of observing the current sample under the model.
- Equivalently, it finds parameters that make the model distribution closest to the empirical data distribution.
- MLE may not exist and may not be unique.
- MLE can be viewed as minimizing KL divergence. By the LLN, MLE can converge to the true distribution parameters with large samples.

### Relative Entropy and KL Divergence
- Relative entropy / KL divergence measures the information loss when using distribution \(Q\) to approximate the true distribution \(P\).

### Confidence Interval
- A confidence interval is an interval estimate for an unknown parameter of the population distribution that generated the sample.
- Common wrong definition: "the parameter has a 95% probability of falling in this interval."
- Why wrong: in frequentist statistics, once a specific interval is constructed, it either contains the parameter or it does not; probability does not apply to that fixed interval.
- Correct definition: if we repeat sampling infinitely many times and construct intervals using the same method, 95% of those intervals contain the unknown parameter.

### Taylor Expansion
- Taylor expansion approximates a function near a point using a polynomial. It uses derivative information at that point to build a local approximation.
- First-order Taylor expansion:
    $$f(x) \approx f(a) + f'(a)(x-a)$$
    This is the tangent-line approximation. At \(a\), the tangent and original function have the same value.
- Second-order Taylor expansion:
    $$ f(x) \approx f(a)+ f'(a)(x-a)+ \frac{f''(a)}{2!}(x-a)^2$$
    The second-order term adds curvature information.
- \(n\)-th order Taylor expansion:
    $$f(x)=f(a)+ f'(a)(x-a)+ \frac{f''(a)}{2!}(x-a)^2+ \cdots+ \frac{f^{(n)}(a)}{n!}(x-a)^n+ R_n(x)$$
- Lagrange remainder:
    $$R_n(x)=\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-a)^{n+1},\quad \xi \in (a,x)$$
- Common Maclaurin expansions:
    $$e^x=\sum_{n=0}^{\infty}\frac{x^n}{n!}$$
    $$\sin x=x-\frac{x^3}{3!}+\frac{x^5}{5!}-\cdots$$
    $$\cos x=1-\frac{x^2}{2!}+\frac{x^4}{4!}-\cdots$$
    $$\ln(1+x)=x-\frac{x^2}{2}+\frac{x^3}{3}-\cdots\quad (|x|<1)$$
- Taylor expansion is the theoretical basis of gradient descent:
    $$L(\theta+\Delta)\approx L(\theta)+\nabla L(\theta)^T\Delta,\quad \Delta=-\eta\nabla L$$

### Newton's Method
- Newton's method uses first and second derivative information to iteratively approach an optimum. Compared with gradient descent, it uses curvature and can converge faster near the optimum.

### Hessian Matrix
- The Hessian matrix contains all second-order partial derivatives. It describes local curvature and appears in Newton's method and second-order optimization.

### Chi-Square Test
- A chi-square test is used to judge whether two categorical variables are associated.

# SVM (Support Vector Machine)
### Introduction
- SVM searches for a separating hyperplane that maximizes the margin between classes.
- The samples closest to the decision boundary are called support vectors. They determine the final boundary.
- A larger margin usually implies better generalization.

### Hard-Margin SVM (Linearly Separable)
- Used when the data are perfectly linearly separable.
- Objective:
    $$\min_{w,b}\frac{1}{2}\|w\|^2$$
    subject to:
    $$y_i(w^Tx_i+b)\ge 1$$
- The margin width is \(\frac{2}{\|w\|}\), so minimizing \(\|w\|^2\) maximizes the margin.

### Soft-Margin SVM (Not Perfectly Separable)
- Introduces slack variables \(\xi_i\) to allow some violations.
- Objective:
    $$\min_{w,b,\xi}\frac{1}{2}\|w\|^2+C\sum_i\xi_i$$
- \(C\) controls the tradeoff between margin size and classification violations.
- Larger \(C\): stricter penalty, less tolerance for misclassification, higher overfitting risk.
- Smaller \(C\): more tolerance, wider margin, stronger regularization.

### Kernel Function
- Kernel functions map data into a higher-dimensional space without explicitly constructing the transformed feature space.
- Common kernels: linear kernel, polynomial kernel, RBF kernel.
- RBF can model nonlinear boundaries, but it is sensitive to hyperparameters.

# Linear Models
### OLS Linear Regression
- OLS minimizes the sum of squared residuals:
    $$\min_\beta \sum_{i=1}^{n}(y_i-\hat y_i)^2$$
- In matrix form:
    $$\hat\beta=(X^TX)^{-1}X^Ty$$
- OLS assumes approximate linear relationship, independent errors, constant variance, and low multicollinearity.

### Lasso Regression (L1 Regularization)
- Lasso adds an L1 penalty:
    $$\min_\beta \sum_i(y_i-\hat y_i)^2+\lambda\sum_j|\beta_j|$$
- L1 can shrink some coefficients exactly to zero, so it can perform feature selection.

### Ridge Regression (L2 Regularization)
- Ridge adds an L2 penalty:
    $$\min_\beta \sum_i(y_i-\hat y_i)^2+\lambda\sum_j\beta_j^2$$
- L2 usually does not make coefficients exactly zero, but it stabilizes estimates under multicollinearity.

### Elastic Net
- Elastic Net combines L1 and L2:
    $$\lambda\left(\alpha\sum_j|\beta_j|+(1-\alpha)\sum_j\beta_j^2\right)$$
- It is useful when features are correlated and we still want some feature selection behavior.

### Logistic Regression
- Logistic regression models binary classification probability:
    $$p(y=1|x)=\sigma(w^Tx+b)=\frac{1}{1+e^{-(w^Tx+b)}}$$
- It optimizes log loss / cross entropy.
- The output is a probability, and a threshold converts it into a class label.

### Softmax Regression
- Softmax regression generalizes logistic regression to multi-class classification:
    $$p(y=k|x)=\frac{e^{z_k}}{\sum_j e^{z_j}}$$
- It uses multi-class cross entropy as the objective.

# Ensemble Learning
### 1. Core Idea
- Ensemble learning combines multiple weak models into a stronger model to reduce variance and/or bias and improve generalization.
- The two major ideas are Bagging and Boosting.

### 2. Bagging
- Bagging uses bootstrap sampling on the training set.
- Multiple models are trained in parallel, often using unpruned decision trees.
- Classification uses voting; regression uses averaging.
- Bootstrap sampling means sampling with replacement from the original dataset. Samples not selected are out-of-bag (OOB) samples.
- Bagging mainly reduces variance. If base learners have variance \(\sigma^2\) and pairwise correlation \(\rho\), then:
    $$\mathrm{Var}\big(\hat f_{\text{bag}}(x)\big)=\sigma^2\left(\rho+\frac{1-\rho}{B}\right)$$
- This shows why reducing correlation among base learners is important.
- OOB ratio is approximately 36.8%, because:
    $$\left(1-\frac{1}{n}\right)^n\to e^{-1}$$

### 3. Boosting
- Boosting trains weak learners sequentially. Later learners correct earlier learners' mistakes.
- In essence, boosting performs gradient descent in function space.
- Bagging mainly reduces variance; Boosting mainly reduces bias.

### 4. Bagging vs Boosting
| Dimension | Bagging | Boosting |
|----------|---------|----------|
| Core idea | Train models independently and average | Train sequentially, each model fixes previous errors |
| Training | Parallel | Sequential |
| Data handling | Bootstrap sampling | Change sample weights / fit residuals |
| Sample weights | Same | Different |
| Model relationship | Independent | Strongly dependent |
| Main goal | Reduce variance | Reduce bias |
| Overfitting | Less likely | Easier, needs regularization |
| Noise resistance | Strong | Weak, especially AdaBoost |
| Typical algorithms | Random Forest | AdaBoost / GBDT / XGBoost / LightGBM |

- Sparse data often favors Boosting because useful features are rare; random feature subsampling in Bagging may miss them, while Boosting repeatedly strengthens useful signals.

### 5. Random Forest
- Workflow:
    - Bootstrap sample the data.
    - Randomly select feature subsets at each split to reduce correlation among trees.
    - Build many trees and aggregate by voting or averaging.
- Advantages:
    - Hard to overfit.
    - No feature standardization required.
    - Handles nonlinear relationships.
    - Robust to noise.
    - Can estimate feature importance.
    - Parallelizable.
- Disadvantages:
    - Lower interpretability.
    - Larger model and slower inference.
    - Often weaker than Boosting on extremely sparse data.

### 6. AdaBoost
- AdaBoost increases the weights of samples misclassified by previous learners, producing a strong classifier from weak classifiers.
- Classification workflow:
    - Initialize sample weights \(w_i^{(1)}=\frac{1}{n}\).
    - Train a weak classifier under current weights.
    - Compute weighted error \(\varepsilon_t\).
    - Compute learner weight:
        $$\alpha_t=\frac{1}{2}\ln\left(\frac{1-\varepsilon_t}{\varepsilon_t}\right)$$
    - Update sample weights:
        $$w_i^{(t+1)}=w_i^{(t)}\exp(-\alpha_t y_i h_t(x_i))$$
    - Normalize weights.
    - Final classifier:
        $$F(x)=\sum_{t=1}^{T}\alpha_t h_t(x)$$
- Regression version normalizes absolute errors, computes weighted error, and updates sample weights based on model error.
- AdaBoost is interpretable through learner weights and errors, but it is very sensitive to noise.

### 7. GBDT
- GBDT optimizes the overall model through gradient descent. Each round fits the **negative gradient / residual** of the current model.
- The weak learner learns the direction in which current predictions should be corrected.
- All weak learners are added together to form the final strong learner.
- Binary classification:
    - Initialize \(F_0(x)=\log\frac{p}{1-p}\).
    - Use log loss:
        $$\mathcal L=-[y\log p+(1-y)\log(1-p)]$$
    - Residual / negative gradient:
        $$r_i=y_i-p_i$$
    - Train CART regression trees to fit residuals and update:
        $$F_t(x)=F_{t-1}(x)+\eta f_t(x)$$
- Regression:
    - Initialize \(F_0(x)=\bar y\).
    - For MSE, residual is \(r_i=y_i-F_{t-1}(x_i)\).
    - Each tree fits residuals; leaf outputs are usually residual means.
- GBDT uses regression trees because gradients / residuals are continuous values.
- Advantages:
    - Strong nonlinear fitting ability.
    - Supports multiple loss functions.
    - No feature standardization required.
    - Tree splits are robust to monotonic scaling and many outliers.
- Disadvantages:
    - Serial training is slow.
    - Sensitive to hyperparameters.
    - Can overfit because each tree fits previous mistakes and may amplify noise.

### 8. XGBoost
- XGBoost is still a boosting tree model, but it adds regularization to the objective:
    $$Obj=\sum_i\mathcal L(y_i,\hat y_i)+\sum_k\Omega(f_k)$$
    $$\Omega(f)=\gamma T+\frac{1}{2}\lambda\sum_j w_j^2$$
- \(T\): number of leaves.
- \(\gamma\): cost of adding a leaf.
- \(w_j\): output value of leaf \(j\).
- \(\lambda\): L2 regularization on leaf weights.
- XGBoost uses second-order Taylor expansion:
    $$g_i=\frac{\partial l(y_i,\hat y)}{\partial \hat y},\quad h_i=\frac{\partial^2 l(y_i,\hat y)}{\partial \hat y^2}$$
- For a leaf \(j\):
    $$G_j=\sum_{i\in I_j}g_i,\quad H_j=\sum_{i\in I_j}h_i$$
    $$w_j^*=-\frac{G_j}{H_j+\lambda}$$
- The split gain is:
    $$Gain=\frac{1}{2}\left(\frac{G_L^2}{H_L+\lambda}+\frac{G_R^2}{H_R+\lambda}-\frac{G^2}{H+\lambda}\right)-\gamma$$
- Advantages over traditional GBDT:
    - Uses second-order gradients.
    - Adds regularization.
    - Learns optimal leaf weights.
    - Supports parallel split calculation.
    - Handles missing values by learning default directions.

### 9. LightGBM
- LightGBM is a GBDT framework with CART as base learner. It is faster mainly because of:
- **EFB (Exclusive Feature Bundling)**:
    - Bundles mutually exclusive sparse one-hot features to reduce feature dimension and memory usage.
- **GOSS (Gradient-based One-Side Sampling)**:
    - Keeps large-gradient samples and samples part of small-gradient samples with reweighting.
    - Speeds training but can overfit noisy high-gradient samples.
- **Leaf-wise growth**:
    - Splits the leaf with maximum gain each time, rather than splitting level by level.
    - It can reduce loss faster but is more prone to overfitting, so depth and leaf-size constraints are important.
- **Histogram algorithm**:
    - Buckets continuous values into bins and computes gradient statistics by bin.
    - Faster and memory-efficient, but extreme distributions may lose some detail.

### 10. CatBoost
- CatBoost is a GBDT framework designed to handle categorical features well.
- It uses ordered boosting and target encoding with historical / ordered statistics to avoid label leakage.
- Prediction shift means the training-time and prediction-time distributions differ because training features or gradients carry label information.
- CatBoost reduces prediction shift by computing category encodings from earlier samples in a random order; for sample \(i\), only labels from samples before \(i\) are used.
- K-fold target encoding can also reduce leakage, but CatBoost makes this idea part of the algorithm.
