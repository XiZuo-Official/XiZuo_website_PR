明确问题- 数据收集- 数据清洗 - 特征工程 - 数据集划分 - 建模 - 训练 - 模型评估 - 调参优化 - 上线监控
# 数学
### 1. 大数定律LLN（Law of Large Numbers）
- 大数定律：在**独立重复实验**中，重复实验次数足够多时，事件发生的**频率**趋近于其理论**概率**，**样本平均值**会趋近于**真实的期望值**。

- 弱大数定律：**独立同分布**随机变量序列的样本均值会依概率收敛于其数学期望。偏离真实均值的概率几乎为0，但每条样本路径不一定真的收敛。

- 强大数定律：证明了样本均值绝对会收敛于期望。
- 伯努利大数定律：0-1分布情况下，弱大数定律成立。
- 切比雪夫大数定律：iid前提下，只要期望和方差存在，强大数定律就成立
- 辛钦大数定律：iid前提下，只要期望存在，强大数定律就成立
- 柯尔莫哥洛夫强大数律：只要随机变量独立，且均值和方差存在，强大数定律就成立。

### 中心极限定理
- iid情况下，当样本数量足够大时，无论单个随机变量本身服从什么分布，这些变量的均值会近似服从正态分布
- 切比雪夫大数定律为CLT提供了方差如何控制分布偏离均值的概率上界。
- CLT的前提是iid, 均值和方差存在
- 更一般情况下的CLT要求独立且高阶矩存在（也就是四阶矩 峰度 控制的尾部不能太厚，极端值影响小）

### 极大似然估计 MLE
- 根据样本去推断总体的分布参数。核心思想是找到参数，可以让当前样本在该模型下的似然函数最大。或者找到参数，使模型分布最接近数据的经验分布。
- 极大似然估计不一定存在，也不一定唯一
- MLE相等于最小化KL散度 根据大数定律，MLE可以在大样本下收敛到真实分布的参数。


### 相对熵和KL散度
- 相对熵/KL散度 指的是，对于真实世界分布P，使用Q去拟合时损失的信息量，公式为：



### 置信区间
- 置信区间是是对产生这个样本的**总体的参数分布**中的某**一个未知参数值**，以区间形式给出的估计
- 经典错误定义：参数有95%的概率会落在该置信区间内，该区间有95%的概率涵盖了分布参数
- 错误原因：严格频率学派认为，一旦一个区间被构建，就只存在涵盖或者未涵盖参数两种可能，无概率而言，95%不可针对某一个特定区间。
- 正确定义是：无限次重复抽样，用同样的方法构造区间，有 95% 的区间会包含该未知参数

### 泰勒展开
- 泰勒展开的核心思想是用一个函数在某一点附近的多项式去逼近它。本质是用函数在某点的各阶导数信息，构造局部近似
- **一阶泰勒展开（线性近似）**
    - 设函数在 $x=a$ 处可导：
    $$f(x) \approx f(a) + f'(a)(x-a)$$
    - 也就是该点的切线方程。在切点a处，切线的函数值和原函数的值完全相等。但是如果要获取附近的函数值，则需要更高阶的泰勒展开

- 二阶泰勒展开
    - 如果二阶可导：
    $$ f(x) \approx f(a)+ f'(a)(x-a)+ \frac{f''(a)}{2!}(x-a)^2$$
    - 比切线多了曲率信息（concavity）

- n阶泰勒展开
    - 若函数在 $a$ 处 $n$ 阶可导：
    $$f(x)=f(a)+ f'(a)(x-a)+ \frac{f''(a)}{2!}(x-a)^2+ \cdots+ \frac{f^{(n)}(a)}{n!}(x-a)^n+ R_n(x)$$

- 拉格朗日余项（Lagrange Remainder）
$$R_n(x)=\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-a)^{n+1} ,  \xi \in (a,x)$$
    - 表示误差由下一阶导数和距离的幂共同决定。

- Maclaurin 展开（a = 0处）

    - 指数函数
    $$e^x=\sum_{n=0}^{\infty}\frac{x^n}{n!}$$
    - 正弦函数
    $$\sin x=x-\frac{x^3}{3!}+\frac{x^5}{5!}-\cdots$$
    - 余弦函数
    $$\cos x=1-\frac{x^2}{2!}+\frac{x^4}{4!}-\cdots$$
    - 对数函数
    $$\ln(1+x)=x-\frac{x^2}{2}+\frac{x^3}{3}-\cdots\quad (|x|<1)$$

- 泰勒展开在梯度下降中的理论基础
    - 一阶展开：
    $$L(\theta + \Delta)\approx L(\theta)+\nabla L(\theta)^T \Delta$$ $$\Delta = -\eta \nabla L$$

### 牛顿法

### 海森矩阵

### 卡方检验
- 用来判断“两个分类变量是否有关联”的统计方法




# 数据清洗 / 预处理
### 1. 查找缺失值
- 按表查询
    ```python
    df.info() # 表概览
    df.isna().any().any() # 查询全表是否有缺失值：BOOL
    np.where(df.isna()) # 精确定位缺失值坐标（适用于极少缺失值）
    df.isna().corr() # 返回pearson系数表，查询特征之间缺失情况的相关性
    ```
- 按列查询
    ```python
    df.isna().any() # 每列是否有缺失值
    df.loc[:, df.isna().any()]# 筛选有缺失的列
    df.isna().sum() # 每列缺失值个数，检查特征是否脏
    df.isna().mean() # 每列缺失比例
    ```
- 按行查询
    ```python
    df.isna().any(axis=1) # 每行是否有缺失
    df[df.isna().any(axis=1)] # 筛选出有缺失的行
    df.isna().sum(axis=1) # 每行缺失值个数，检查样本是否脏
    df.isna().mean(axis=1) # 每行缺失比例
    ```

- 检查特殊占位符
    ```python
    df.isin([0, "Unknown", ""]).any().any() # 查全表有无占位符
    df.isin([0, "Unknown", ""]).any() # 查那些列有占位符
    df.isin([0, "Unknown", ""]).any(axis=1) # 查哪些行有占位符
    df[df.isin([0, "Unknown", ""]).any(axis=1)] # 筛选有占位符的行
    df.loc[:, df.isin([0, "Unknown", ""]).any()] # 筛选有占位符的列
    df.isin([0, "Unknown", ""]) # 返回同形状布尔分布表
    ``` 
- 时间序列查询缺失值
    ```python
    df[df['price'].isna()] # 返回缺失price特征的整行，可以看到日期是否连续
    df['price'].isna().astype(int) # 返回price特征每行是否缺失并用1/0标记 （需要日期索引）
    df.loc[:, ['date', 'price']].assign(miss=df['price'].isna().astype(int)) # 同上，但索引不为日期，因此手动拉日期来看
    df['price'].isna().resample('M').sum() # 按月分组，查询每月price缺失数（必须日期索引）
    ```
- 其他技巧
    ```python
    import numpy as np
    import pandas as pd
    df.shape # 看数据集的形状
    df.shape[0] # 看有多少行（二维数据样本数）
    df.shape[1] # 看有多少列（二维数据特征数）
    np.unique(df) # 看表里有多少非重复值
    len(np.unique(df)) # 返回非重复值的数量
    ```

### 2. 缺失值处理

- **删除**
    - 缺失比例小，且随机的情况下可用
    - 容易破坏时间序列结构
    ```python
    df.dropna() # 删除所有含缺失值的行
    df.dropna(axis=1) # 删除所有含缺失值的列
    ```
- **默认值填充**
    - 类别特征可根据业务意义用Unknown表示
    - 时间序列缺失，数值缺失通常不填
    ```python
    df['gender'] = df['gender'].fillna('Male')

    df = df.fillna({
    'income': 0,
    'gender': 'Unknown'
    }) # 用dict一次填多列
    ``` 
- **统计值填补**
    ```python
    df['income'] = df['income'].fillna(df['income'].mean()) # 均值填补
    df['income'] = df['income'].fillna(df['income'].median()) # 中位数填补
    df['gender'] = df['gender'].fillna(df['gender'].mode()[0]) # 众数填补，0表示取第一个众数

    df = df.fillna({
        'income': df['income'].median(),
        'age': df['age'].median(),
        'gender': df['gender'].mode()[0]
    }) # 一次填多列
    ```
    - 众数：适用类别型特征，类别数量少，主流类别占比高
    - 中位数：适用数值型特征，有偏态。会导致压缩方差
    - 均值：适用数值型特征，对称分布，异常值少。会导致压缩方差
- **缺失指示变量**
    - 步骤：
        1) 先创建指示变量作为新特征，表示原特征是否缺失(BOOL)。
        2) 填补原特征
        3) 被填补的**原特征**和**指示变量**作为两个特征参与建模
    - 适用于缺失值非随机情况，例如受访者不披露资产
    - 缺失完全随机时会导致噪声
    - 类别列经常用Unknown作类别而不用指示变量
    ```python
    df['income_missing'] = df['income'].isna().astype(int) #创建指示变量
    df['income'] = df['income'].fillna(df['income'].median()) 
    ```
- **分组填补**
    ```python
    df['salary'] = (
        df.groupby('industry')['salary'] #把数据按行业分组，在每个组里都取salary
        .transform(lambda x: x.fillna(x.median())) #.transform()表示对前面每一组做变换，但返回长度必须一致
    ) # lambda表示匿名函数，形参x接收到的信息为每一组的salary
    ```
    - 群体差异明显的时候适用
    - 分组后样本少，分组变量本身也缺失时不适用

- **插值法**
    ```python
    df['price'].interpolate() # 线性插值，适用缺失值两边最近的样本
    df['price'].ffill() # 前向填充，用上一个值来填充
    df['price'].bfill() # 后向填充
    df['price'].interpolate(method='time') # 时间间隔插值。要求index为有序时间
    ```
- **多项式插值**
    - 原理是必有一个n-1阶的多项式曲线可穿过平面上n个样本点
    - 阶数为1就等于双样本线性插值
    - 容易出现Runge现象，阶数高时，为了穿过所有点，曲线会剧烈震荡
    - 单个点的变动容易影响整条曲线
    ```python
    df['price'].interpolate(method='polynomial', order=2) # order为阶数
    ```
- **spline插值**

    - 步骤:
        1) 用若干个多项式来拼接成平滑曲线
        2) 设定好阶数n后，算法会使用最近的n+1个点，划分为n段，每段都做一个n阶多项式曲线
        3) n条曲线在相接处值相等，1阶，2阶～n-1阶导数连续
        4) 联立方程组后求出n个多项式
    - 适用时间序列数据，变化连续平滑，缺失点零星，非线性，关注趋势。
    - 不使用大断连续缺失，结构性断点（政策，危机），跳跃变量，尾部风险，无序数据。
    - **为什么工业界常用cubic spline**
        - cubic spline 就是三次样条插值（三阶）
        - 因为正好函数值，一阶导，二阶导连续
        - 一阶导表示函数本身没有拐角，二阶导连续表示曲线弯曲自然
        - 更高阶更光滑，但对噪声过于敏感，数值不稳定
        - 三次多项式局部性强，不容易被远处的点影响
    ```python
        # pandas写法
    df['price'].interpolate(method='spline', order=3)  
    ```
    ```python
    # scipy底层写法
    from scipy.interpolate import CubicSpline
    x = df.index.astype('int64') # 设定索引，必须为数值
    y = df['price'] # 设定要填补的特征

    cs = CubicSpline(x[~y.isna()], y.dropna()) # cs = CubicSpline(x_known, y_known)； ~y.isna()表示与y.isna()相反
    df.loc[y.isna(), 'price'] = cs(x[y.isna()]) # 左边表示填充，右边表示把缺失行的索引输入cs函数里，得出特征y
    ```
- **模型填充**
    - 可采用线性回归，KNN，决策树，随机森林LightBooosts，梯度提升树，深度学习等方法填充
    - 工业界常用随机森林 + 缺失指示变量
    - 适用于变量强相关，特征多且非线性

    ```python
    # 示例随机森林模型填补缺失值代码
    # 代码中存在数据泄露，填补时使用的训练数据在未来的测试集中会用到
    # 实际上用于填补缺失值的训练样本，应当与后期建模划分的训练集一致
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
### 3. 查找异常值
- **描述性统计**
    ```python
    df.describe()
    ```
    - 检查min/max是否离谱
    - std是否过大
    - mean与median是否差距大
- **分布可视化**
    - 直方图
        ```python
        import numpy as np
        np.log1p(df['price']).hist(bins=50)
        ```
        - 看整体形状是否正态，是否左偏右偏
        - 是否长尾或厚尾，异常值往往在尾部。
        长尾是往往是右边拉的很远，均值$>>$中位数
        厚尾说明极端值出现频率高
          > 累积（乘法）效应，资源不均，极端事件导致
          > 会让均值和方差不稳定，梯度不稳定，模型更关注极端样本
        - 是否尖峰
            > 占位符，下限截断（域值以下记0），业务规则（免费交易）
            > 分布不连续，模型学到假信号，均值和方差失真
        - 是否多峰
            > 混了不同群体或机制（混合不同分布）
            > 模型无法学到同一规律，均值无代表性
            
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<img src="pic/Hist.png" width="100%">
   
    - 对数坐标 Log Scale 直方图
        ```python
        import numpy as np
        np.log1p(df['price']).hist(bins=50)
        ```
        - 金融的金额，成交量等容易长尾，有一些大值，因此需要$log(1+x)$变换。
        - 如果$log$后更正态，说明原数据长尾
        - 如果$log$后有极端孤点，说明有异常极端数据

    - 箱线图
        ```python
        import matplotlib.pyplot as plt
        df.boxplot(column='price')
        plt.show()
        ```
        - $Q1$：25% 分位数  
         $Q3$：75% 分位数  
         $IQR = Q3 - Q1$

        - 异常值定义：
        $$
        x < Q1 - 1.5 \times IQR \quad \text{或} \quad x > Q3 + 1.5 \times IQR
        $$

        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<img src="pic/Box_Plot.png" width="80%">
        - 箱子中间的线: 中位数
        箱子上下边: $Q1 / Q3$
        上下“须”：$1.5\times IQR$ 的范围
        箱外点： 异常值
        - 适合中等样本量，单变量快速扫描，不依赖正态假设
        不适合极端长尾数据（会标一堆点）
 
        - 箱线异常值手动筛选
            ```python
            Q1 = df['price'].quantile(0.25)
            Q3 = df['price'].quantile(0.75)
            IQR = Q3 - Q1

            lower = Q1 - 1.5 * IQR
            upper = Q3 + 1.5 * IQR

            outliers = df[(df['price'] < lower) | (df['price'] > upper)]
            ```

    - $Q-Q$ 图
        - QQ 图用来比较数据分布和某个理论分布（通常是正态分布）是否一致
        - 横轴：理论分布的分位数
        纵轴：样本数据的分位数
        - 每个百分位都差不多 → 分布相似
        尾部差很多 → 尾部行为不一样
        - 
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<img src="pic/QQ.png" width="100%">
        <br>
- **Z-score法**
    - Z-score（标准分数，standard score）用来衡量一个数据点离均值有多远，单位是“标准差”。

    \[
    z = \frac{x - \mu}{\sigma}
    \]

    - \(x\)：样本值  
    \(\mu\)：样本均值（mean）  
     \(\sigma\)：样本标准差（standard deviation）
    - 当 \(|z| > 2\) 时，认为是可能异常值  
     当 \(|z| > 3\) 时，认为是强异常值 

    - 正态分布中约 99.7% 的数据落在 $±3σ$ 内, 超过 $3σ$ 的点出现概率极小
    - Z-score适用于正态分布；不适合偏态、长尾、厚尾或多峰
    对异常值本身敏感，均值和标准差容易被拉偏；小样本情况下不稳定 
- **MAD绝对中位差方法**
    - MAD（Median Absolute Deviation）是一种对异常值稳健的离散程度度量方法。
    与标准差不同，MAD 使用中位数而非均值作为中心，因此不易受极端值影响。
<br>
        1) 需要计算每个样本到中位数的绝对偏差  
        \[
        |x_i - \text{median}|
        \]
        2) 对绝对偏差取中位数  
        \[
        \text{MAD} = \text{median}(|x_i - \text{median}|)
        \]
        - MAD作为绝对偏差中位数，可以表示一个“典型的数据点”离中位数有多远

    - MAD Robust Z-Score
        在正态分布情况下，$MAD = \Phi^{-1}(0.75) = 0.6745 \sigma$
        为与标准差尺度 ($3\sigma$ 标准) 对齐，通常对 MAD 进行缩放：

        \[
        z_{robust} = \frac{x - \text{median}}{1.4826 \times \text{MAD}}
        \]
        - 其中 1.4826 是正态分布下的校正系数，使 MAD 与标准差具有可比性。


        - 常用阈值：\(|z_{robust}| > 3\) 或 \(> 3.5\)

    - MAD不依赖正态分布假设，适用于长尾厚尾，异常值较多的现实数据，如金融价格、交易金额、用户行为数据。
    - 特点是使用中位数作为中心，稳健性强，判断标准不易被异常值“污染” 

### 4. 异常值处理
- **删除**
对明显错误数据直接删除
- **截尾 Winsorization**
将超出百分位 (两端 1%) 的数值替换为百分位处的边界值，好处是会保留样本
    ```python
        df["income"] = df["income"].clip(
            lower=df["income"].quantile(0.01),
            upper=df["income"].quantile(0.99)
        )
    ```
- **新增标记变量**
    将极端值标记出来，以“是否极端”作为新特征列
    ```python
    df["is_high_income"] = (df["income"] > threshold).astype(int)
    ```
- **非线性变换**
    > 非线性变换会压缩异常值对模型的影响。目标减少极端值的杠杆效应，改善偏态 / 长尾，提升模型稳定性


    - **对数变换**
        - 适用于右偏、长尾数据，如金额/收入/交易量/计数，异常值主要在大值端
        必须为非负数据
        ```python
        import numpy as np
        df["x_log"] = np.log(df["x"])
        df["x_log1p"] = np.log1p(df["x"]) # 防止含0
        ```
    - **平方根变换**
        - 适用于中轻度右偏、长尾数据，泊松型数据，比 $log$ 温和
        必须为非负数据
        ```python
        import numpy as np
        df['x_sqrt'] = np.sqrt(df['x'])
        df['x_sqrt'] = np.sqrt(df['x'] + 1e-6) #防止含0
        ```
    - **Box-Cox 变换**
        - 是参数化的幂变换，对大值进行压缩，不同 \(\lambda\) 对异常值的压缩强度不同。$\lambda = 0 $ 时等同于 $log$
        - 原理是通过选择合适的参数 \(\lambda\)，使数据更接近正态分布
            > 变换后的数据应该满足：$x^{(\lambda)} \sim \mathcal{N}(\mu, \sigma^2)$, 因此可通过极大似然估计计MLE计算变换后数据在正态分布假设下的对数似然值，并得出参数$\lambda$ $$
                \ell(\lambda)
                =
                -\frac{n}{2}\log(\hat{\sigma}^2_\lambda)
                +
                (\lambda - 1)\sum_{i=1}^{n} \log x_i
                $$
        - 变换后变量的解释性会降低
        - 必须为正数，非负非0，变换式为：
            $$
            x^{(\lambda)} =
            \begin{cases}
            \dfrac{x^\lambda - 1}{\lambda}, & \lambda \neq 0 \\
            \log(x), & \lambda = 0
            \end{cases}
            $$
        - scipy 代码
            ```python
            from scipy.stats import boxcox

            amount_bc, lambda_hat = boxcox(df['amount']) # Box-Cox 变换

            df['amount_boxcox'] = amount_bc # 保存结果
            print("Optimal lambda:", lambda_hat) # 查看参数
            ```
        - sklearn 代码
            ```python
            from sklearn.preprocessing import PowerTransformer

            pt = PowerTransformer(method='box-cox', standardize=True) # 创建变换器对象，stanardize代表变化后是否将尺度标准化

            df['amount_boxcox'] = pt.fit_transform(df[['amount']]) # 拟合变换并存入结果
            ```
    - **Yeo – Johnson 变换**
        - 同样是幂变换，改变偏态、长尾和异常值影响
        - 允许数据是负数或0
        - 当 \(x \ge 0\) 时：
        \[
        x^{(\lambda)} =
        \begin{cases}
        \frac{(x+1)^\lambda - 1}{\lambda}, & \lambda \neq 0 \\
        \log(x+1), & \lambda = 0
        \end{cases}
        \]
        当 \(x < 0\) 时：
        \[
        x^{(\lambda)} =
        \begin{cases}
        -\frac{(1-x)^{2-\lambda} - 1}{2-\lambda}, & \lambda \neq 2 \\
        -\log(1-x), & \lambda = 2
        \end{cases}
        \]
            > $x+1$ 的是为了保证 $x$ 可以取0，且在$\lambda = 0 $ 时两段函数可以平滑过渡。$(x + 1) ^ \lambda$ 后面 减 1 是为了锚定 $\lambda = 1$ 的情况下等同于不变换数据。
        - 适用于偏态分布，长尾问题，异常值对线性模型的杠杆效应，违反正态性假设等情况
        - scipy 代码
            ```python

            from scipy.stats import yeojohnson
            amount_yj, lambda_hat = yeojohnson(df['amount']) 

            df['amount_yeojohnson'] = amount_yj
            print("Optimal lambda:", lambda_hat)
            ```
        - sklearn 代码
            ```python
            from sklearn.preprocessing import PowerTransformer

            pt = PowerTransformer(method="yeo-johnson", standardize=False)
            X_train_yj = pt.fit_transform(X_train[["x"]])
            X_test_yj  = pt.transform(X_test[["x"]])
            ```


### 5. 标准化
- 标准化定义
    - 标准化是将特征变换为 **均值为 0、标准差为 1** 的过程，最常用的是 **Z-score 标准化**：
        > 标准化是线性转化，不会改变原分布。

    \[
    x_{\text{std}} = \frac{x - \mu}{\sigma}
    \]

    $\mu$：样本均值（mean）
    $\sigma$：样本标准差（standard deviation）

- 整个特征集的标准化代码
    ```python
    # 防止数据泄露，训练集和测试集必须分开标准化。
    # 训练集用fit，测试集只能用transform。
    from sklearn.preprocessing import StandardScaler

    scaler = StandardScaler() #创建标准化对象

    # X_train全为数值列
    X_train_std = scaler.fit_transform(X_train) 
    X_test_std  = scaler.transform(X_test)
    ```
- 对指定列的标准化代码
    ```python
    from sklearn.preprocessing import StandardScaler

    cols_to_scale = ["age", "income"] # 指定需要标准化的列
    scaler = StandardScaler() #创建对象
    
    # 下方需就地赋值，因此需要copy(),X_train_std和X_train不可指向同一内存
    X_train_std = X_train.copy()
    X_test_std  = X_test.copy()

    # 用训练后的cols_to_scale列替换复制表里的cols_to_scale列
    X_train_std[cols_to_scale] = scaler.fit_transform(X_train[cols_to_scale])
    X_test_std[cols_to_scale]  = scaler.transform(X_test[cols_to_scale])
    ```


- 标准化作用
    - **消除量纲影响**：避免大尺度特征主导模型
    - **距离可比**：对基于距离/内积的模型至关重要
    - **加速收敛**：提升梯度下降的数值稳定性
        > 梯度下降公式中，特征的量纲问题导致对应的权重梯度：$\frac{\partial L}{\partial w_j} = x_j (\hat{y} - y)$ 的大小不同，从而无法调控统一的学习率  $\eta$
    - **正则化友好**：使 L1/L2 惩罚在不同特征上公平
        > 正则化惩罚权重，小尺度特征的权重天然比大尺度大，惩罚力度太高。
- 适用模型

    | 建模机制 | 模型 | 为什么需要标准化 |
    |---------|----------|------------------|
    | 基于距离 | KNN、K-means、层次聚类 | 距离需要可比，否则会被尺度较大的特征主导 |
    | 基于内积 | SVM、PCA、线性模型 | 内积大小受尺度影响，向量方向被扭曲 |
    | 梯度优化 | Linear、Logistic、神经网络 | 梯度量级不一致，导致收敛变慢或不稳定 |
    | 正则化项| Ridge、Lasso、Elastic Net | L1/L2 惩罚在不同尺度特征上不公平 |
- 为什么树模型不需要标准化数据：
   - 树模型不考虑数值的量纲，没有距离，内积和梯度。影响树模型的只有数值排序和分裂阈值。标准化后分裂得到的左右子集相同，信息增益/Gini/MSE 降幅不变

### 6. 归一化

- 归一化定义
    - 归一化是将特征线性映射到一个固定区间（通常是 $[0, 1]$）的过程，最常用的是 **Min-Max 归一化**：

    \[
    x_{\text{norm}} = \frac{x - x_{\min}}{x_{\max} - x_{\min}}
    \]

    $x_{\max} / x_{min}$：样本最大 / 小值  

    <br>
- 特征集的归一化代码
    ```python
    from sklearn.preprocessing import MinMaxScaler

    scaler = MinMaxScaler() 

    X_train_norm = scaler.fit_transform(X_train)
    X_test_norm  = scaler.transform(X_test)
    ```

- 指定列的归一化代码
    ```python
    from sklearn.preprocessing import MinMaxScaler

    cols_to_scale = ["age", "income"]  
    scaler = MinMaxScaler()

    X_train_norm = X_train.copy()
    X_test_norm  = X_test.copy()

    X_train_norm[cols_to_scale] = scaler.fit_transform(X_train[cols_to_scale])
    X_test_norm[cols_to_scale]  = scaler.transform(X_test[cols_to_scale])
    ```

- 归一化作用
    - **统一数值范围**：将不同量纲的特征压缩到相同区间
    - **避免数值过大**：提升数值稳定性，减少溢出风险
    - **适合有边界的特征**：如比例、概率、像素值等
    - **利于基于距离的模型**：在特征原本具有相同语义尺度时效果较好
        > 归一化不会消除偏态（skewness），只进行线性缩放

- 归一化适用模型
    > 实际上基本不用

    | 建模机制 | 模型 | 为什么需要归一化 |
    |---------|------|------------------|
    | 基于距离 | KNN、K-means | 距离受特征数值范围直接影响 |
    | 神经网络+有界激活函数 | NN（含 Sigmoid / Tanh） | 输入落在激活函数敏感区间 |
    | 图像数据 | CNN | 像素值天然有固定上下界 |
    | 特征有自然边界 | 比例、概率 | 保留原始区间语义 |

- 归一化的局限性
    - **对异常值极其敏感**：极端值会压缩其他样本
    - **分布形态不变**：偏态、多峰问题仍然存在
    - **跨数据集不稳定**：当测试集超出训练集范围时，可能出现值 > 1 或 < 0
- 为什么树模型不需要归一化：
    - 树模型只依赖特征排序与分裂阈值
    - 归一化是单调线性变换，不改变样本顺序
    - 左右子集划分结果不变，信息增益 / Gini / MSE 降幅不变

# SVM 支持向量机
### 简介
- 核心思想是一个超平面能够最好地分离不同类别数据，并且在能把样本分开的前提下，让离超平面最近的点尽可能远。

\[
\max \; \text{margin}
\quad \Longleftrightarrow \quad
\min \frac{1}{2}\|w\|^2
\]
- 超平面：\(\;w^\top x+b=0\)
- 点 \(x\) 到超平面距离：
\[
\mathrm{dist}(x,\;w^\top x+b=0)=\frac{|w^\top x+b|}{\|w\|}
\]
- 对样本 \((x_i,y_i)\)：
    - 函数间隔（functional margin）：
    \[
    \hat\gamma_i = y_i(w^\top x_i+b)
    \]

    - 几何间隔（geometric margin）：
    \[
    \gamma_i=\frac{\hat\gamma_i}{\|w\|}=\frac{y_i(w^\top x_i+b)}{\|w\|}
    \]
    $y_i$表示第$i$个样本的真实类别标签，取值为$\{-1,1\}$。如果分类正确，$y_i(w^\top x_i+b)>0$，否则$<0$。

- 目标是最大化最小几何间隔
    几何间隔定义为：
    \[
    \gamma_i = \frac{y_i (w^\top x_i + b)}{\|w\|}
    \] 由于超平面在参数缩放下不变，即 \((w,b)\) 与 \((c w, c b)\) 表示同一分类面，
上述几何间隔在分子分母同时按比例缩放时保持不变，因此可以固定函数间隔的尺度为：
\[
y_i (w^\top x_i + b) \ge 1
\] 在该规范化条件下，距离分类超平面最近的样本满足：
\[
y_i (w^\top x_i + b) = 1
\]因此最小几何间隔为：
\[
\gamma
=
\min_i \gamma_i
=
\frac{1}{\|w\|}
\]于是，最大化最小几何间隔等价于最小化 \(\|w\|\)

### 硬间隔 SVM（线性可分）
- 在线性可分情况下，所有样本都必须满足间隔约束：
\[
y_i (w^\top x_i + b) \ge 1
\]因此原始优化问题为：
\[
\min_{w,b}
\quad
\frac{1}{2}\|w\|^2
\]

\[
\text{s.t.}
\quad
y_i (w^\top x_i + b) \ge 1
\]


### 软间隔 SVM（线性不可分）
- 当数据线性不可分时，允许部分样本违反间隔约束。
引入松弛变量：$\xi_i \ge 0$
约束条件变为：
\[
y_i (w^\top x_i + b) \ge 1 - \xi_i
\]原始优化问题为：
\[\min_{w,b,\xi}\quad \frac{1}{2}\|w\|^2+C \sum_{i=1}^n \xi_i\] \[\text{s.t.} \quad y_i (w^\top x_i + b) \ge 1 - \xi_i
\]\[\xi_i \ge 0\]其中 \(C > 0\) 为惩罚参数，用于权衡间隔最大化和约束违背程度。C越大，对错误分类的惩罚力度越大。

### 核函数（Kernel Function）
- 当数据在原空间线性不可分时，可将样本映射到高维特征空间
- 核函数的本质是在不显式进行高维映射的情况下，完成高维空间中的内积计算
- 有线性核，多项式核，Sigmoid核等
- SVM等默认核是高斯核，可以将数据映射到无限维的空间


# 线性回归
### OLS 线性回归
- 假设目标值与特征之间满足线性关系，则有: $$y = w₁x₁ + w₂x₂ + … + wₚxₚ + b$$将偏置合并，可以写作： $$y = θᵀx$$ 其中：
$$x = (1, x₁, x₂, …, xₚ)ᵀ$$ $$θ = (b, w₁, w₂, …, wₚ)ᵀ$$ $x$ 为一个样本的所有特征的列向量，目标是求出参数 $\theta$，通过最小化损失函数（均方误差 MSE）来找到最优解

- 统计前提
- 线性假设，且不存在完全的共线性
- 误差独立：样本间的误差不相关
- 外生性/零条件均值：误差里没建模的因素，和特征无关
- 同方差：误差的波动不会随X改变而改变
- 误差正态：大样本可无视，因为有中心极限定理


- 损失函数
总体 MSE：
$$L(w,b)=\frac{1}{n}\sum_{i=1}^{n}(y_i-(w^Tx_i+b))^2$$

- 正规方程解析解
合并偏置采用矩阵写法，用 $\tilde X$ 表示带偏置的扩展矩阵：
$$L(\theta)=\frac{1}{n}(y-\tilde{X}\theta)^T(y-\tilde{X}\theta)$$
对 $\theta$ 求梯度：
$$\nabla_\theta L(\theta)=-\frac{2}{n}\tilde{X}^T\left(y-\tilde{X}\theta\right)$$ 令梯度为 0：
$$\tilde{X}^T\tilde{X}\theta=\tilde{X}^T y$$ 解析解为：
$$\theta^*=(\tilde{X}^T\tilde{X})^{-1} \tilde{X}^Ty$$ 仅当$\tilde{X}^T\tilde{X}$ 可逆时有解
    - 可解条件：
        - 唯一解要求是 $\tilde{X}^T\tilde{X}$ 可逆
        - 等价于$\tilde{X}$ 的列满秩（所有列线性无关）
        - 也就是说特征之间不能存在完全的线性相关
    - OLS性质：
        - 无偏性：$E(\hat{\beta})=\beta$，重复抽样多次的平均估计值等于真实参数，不会系统性偏差。
        - 一致性：随着样本增多，估计值逼近真实值
        - 最佳性：ols估计值的方差小于其他线性无偏估计
    - OLS假设：
        - iid
        - 线性，无完全共线性
        - 同方差：误差项的方差恒定，不会受X的波动影响
        - 外生性/零条件均值：解释变量与误差项不相关。遗漏变量和反向因果都导致内生性
        - 无自相关：误差项之间不相关，遗漏时间变量或者滞后性会导致自相关：金融等序列数据中前一个样本会影响后一个样本（机器学习中随机切分数据集，自相关会导致数据泄露）

- 梯度下降法
    - 对参数求梯度：
    $$\frac{\partial L}{\partial w}=-\frac{2}{n}\sum_{i=1}^{n}(y_i-\hat{y}_i)x_i$$
    $$\frac{\partial L}{\partial b}=-\frac{2}{n}\sum_{i=1}^{n}(y_i-\hat{y}_i)$$
    - 梯度方向表示参数损失函数在当前的位置上升最快的方向
    - 因此负梯度方向表示参数参数沿着这个方向移动，使函数值下降最快的方向
    - 更新参数： $$w^{(t+1)}=w^{(t)}-\eta\nabla L(w^{(t)})$$


### Lasso 回归 L1正则化
- 损失函数
$$\min_{w}\quad\underbrace{\frac{1}{2n}\|Xw - y\|_2^2}_{\text{经验风险 / data loss}}+\underbrace{\lambda \|w\|_1}_{\text{L1 正则}}$$ 其中：
$$\|w\|_1 = \sum_{j=1}^d |w_j|$$

- 作用：惩罚权重大的特征。一些特征对预测帮助小，不会改善经验风险，使其在正则化项里增加经验风险，从而达到惩罚效果，使其权重变小甚至压缩为0.
- L1正则化可以让权重变为0，抛弃某些特征，因而可以达到特征筛选的作用，产生稀疏，因此适用于高维稀疏问题，样本数小于特征数时。
- 如果特征量纲不同，大尺度特征权重更小，被惩罚的力度就会低很多，因此需要对特征做标准化，偏置通常不惩罚。

### Ridge 岭回归 L2正则化
- Ridge是在线性回归的基础上加入L2正则化，用来缓解多重共线性与过拟合，提升泛化能力。
- OLS的问题：
    \[\hat\beta_{\text{OLS}} = (X^TX)^{-1}X^Ty\]

    - 如果特征高度相关，\((X^TX)^{-1}\)接近不可逆，会对数据非常敏感，系数方差大
    - 特征数大于样本数时不可逆，无唯一解
    - OLS泛化能力差，最小化训练误差的目标会导致拟合噪声

- Ridge 通过惩罚过大的参数，来限制模型复杂度，可以降低方差，并让模型更平滑。但相比L1正则化，L2不会使权重变为0。
\[\hat{w}_{\text{Ridge}}=\arg\min_{w}\left(\underbrace{\|y - Xw\|_2^2}_{\text{残差平方和 SSE}}+\lambda \underbrace{\|w\|_2^2}_{\text{L2 penalty}}\right)\]     $$\|w\|_2^2 = \sum w_j^2$$

- **为什么L1正则化会把权重变为0，而L2不会**
    - 优化目标是让损失函数最小化，对梯度分解：
    \[\frac{\partial J}{\partial w_j} =\frac{\partial \mathcal L}{\partial w_j} +\lambda \frac{\partial \Omega}{\partial w_j}\]
    - 两种正则化的公式为：
    \[\min_w \; \mathcal{L}(w) + \lambda \|w\|_1\]  \[\min_w \; \mathcal{L}(w) + \lambda \|w\|_2^2\] 

    - 对L1正则化，绝对值函数在零点不可导，因此有次梯度：
        - \[\partial |w_j|=\begin{cases}\{1\} & w_j>0\\ \{-1\} & w_j<0\\ [-1,1] & w_j=0 \end{cases}\]
        - 最优条件为：
            - $w_j>0$时，$\frac{\partial \mathcal L}{\partial w_j}+\lambda=0$
            - $w_j<0$时，$\frac{\partial \mathcal L}{\partial w_j}-\lambda=0$
            - $w_j=0$时，$-\lambda \le \frac{\partial \mathcal L}{\partial w_j} \le \lambda$

    - 对L2正则化，最优条件为：
        \[\frac{\partial \mathcal L}{\partial w_j}+2\lambda w_j=0\] 当权重为0时，损失梯度也是0，除非特征完全无贡献，否则不可能满足。

### 弹性网络 Elastic Net
- 结合了L1和L2，损失函数为：
$$J(w)=\mathcal L(w)+\lambda_1 \|w\|_1+\lambda_2 \|w\|_2^2$$ 也可以写作：
$$J(w)=\frac{1}{2n}\|y-Xw\|_2^2+\lambda \left(\alpha \|w\|_1+(1-\alpha)\|w\|_2^2\right)$$

- Lasso 在特征强相关时，只会随机选择一个特征，其余的都是0，因此无法处理共线性问题且解不稳定，而Ridge无法进行特征选择。


### Logistic 回归
- Logistic模型训练完，预测输出值为样本为1的概率，该概率需要经过线性部分输出的转换得到：
    - 线性部分输出：$\text{logit(p)} = \log\frac{p}{1-p} = z = w^\top x + b$
    - 概率输出部分：$p(y=1\mid x) = \sigma(z) = \frac{1}{1+e^{-z}}$

- 损失函数代表了：模型给每个样本真实类别的概率，取负对数后再求和：$$\mathcal L(w)=-\sum_{i=1}^n\left[y_i\log p_i+(1-y_i)\log(1-p_i)\right]$$ 
- 梯度为：$\nabla_w \mathcal L=X^\top (p-y)$
    - 单参数梯度：$$\frac{\partial \mathcal L}{\partial w_j} = \sum_{i=1}^n(p_i-y_i)x_{ij}$$
- 梯度更新：
$$ w \leftarrow w - \eta \nabla_w \mathcal L(w)$$

### Softmax 回归（多分类 Logistic）

- 线性部分输出（每个类别一个 logit）：
\[
z_k = w_k^\top x + b_k
\]

- 概率输出部分（Softmax）：
\[
p(y = k \mid x)
=
\frac{e^{z_k}}{\sum_{j=1}^K e^{z_j}}
\]

- 损失函数代表了：模型给每个样本真实类别的概率，取负对数后再求和：
\[
\mathcal L(W)
=
-\sum_{i=1}^n
\sum_{k=1}^K
y_{ik}
\log p_{ik}
\] 其中：

\[
    y_{ik}
    =
    \begin{cases}
    1 & \text{样本 } i \text{ 属于类别 } k \\
    0 & \text{否则}
    \end{cases}
\]


- 梯度为：
\[
\nabla_W \mathcal L
=
X^\top (P - Y)
\]
    - 单参数梯度：
    \[
    \frac{\partial \mathcal L}{\partial w_k}
    =
    \sum_{i=1}^n
    (p_{ik} - y_{ik})x_i
    \]

- 梯度更新：
\[W \leftarrow W - \eta X^\top (P - Y)\]

# 决策树
### 1. 信息论

- **信息量**
    - 设某事件发生的概率为 $p(x)$，其信息量定义为：
        $$
        I(x) = - \log_2 p(x)
        $$

       <img src="pic/Info.png" width="100%">

       - 信息本质上是打破原本预期的程度
       - **事件发生的概率越小，所含的信息量越大**
       - 从编码角度出发，概率小的事件需要更多的编码长度来描述。在最优压缩下，描述 $\frac{1}{2}, \frac{1}{4},\frac{1}{8}$ 的等概率事件分别占用1 bit, 2 bit, 3 bit长度的编码
    <br>
- **熵 Entropy**

    - 熵是不确定性的度量。系统的不确定性越大，熵越高
    - 对于离散随机变量 $Y$，有 $k$ 个类别，对应概率分别 为 $p_1, p_2, ..., p_k$, 则信息熵（离散熵）为：

        $$
        H(Y) = - \sum_{i=1}^{k} p_i \log_2 p_i
        $$

        也就是平均信息量：

        $$
        H(Y) = \mathbb{E}[-\log_2 p(Y)]
        $$
    - 连续型随机变量则为微分熵：

        $$
        H(Y) = - \int_{-\infty}^{\infty} f(y) \log f(y)\, dx
        $$
        - 微分熵以 $e$ 为底，因此单位不为bit，而是nat

    - 若有一个类别概率为1，则没有不确定性，熵为0。
    - 多类别下，均匀分布时熵最大，$H_{\max} = \log_2 k$，$k$ 为类别
<br>
- **条件熵**
    - $X$ 为特征，$Y$ 为事件，条件熵 $H(Y|X)$ 表示在已知 $X$ 的情况下，$Y$ 还剩下多少不确定性。
    - 计算方法是每种 $X$ 情况下 $Y$ 的信息熵的加权平均：
    \[
    H(Y \mid X)
    =
    \sum_{x} p(x)\, H(Y \mid X=x)
    \] 其中：\[
    H(Y \mid X=x)
    =
    -\sum_{y} p(y \mid x)\log p(y \mid x)
    \]

- **信息增益**

    - 表示一个特征能减少多少不确定性，也称互信息
    - 公式为为 原熵 - 条件熵：
        \[
        IG(Y, X) = H(Y) - H(Y\mid X)
        \]
        - $X$ 为特征，$Y$ 为变量
        - \(IG\) 越大，说明 \(X\) 对 \(Y\) 的解释能力越强。
        - \(IG=0\) 表示 \(X\) 对 \(Y\) 没提供任何信息（独立）
<br>
- **基尼指数**
    - 衡量一个数据集合中的不纯度（impurity）
    - 衡量方式是通过表示随机抽两个样本，它们属于不同类别的概率：
    $$
    Gini = 1 - \sum_{i=1}^{k} p_i^2
    $$
    - Gini指数为0时，数据集最纯，只有一个类别，均匀分布时Gini指数最大

### 2. ID3 决策树
- 是一种分类算法，核心思想是通过数的分裂让数据更纯，类别更确定，减少不确定性。衡量分裂效果的指标使用信息增益，IG越大划分效果越好。
- ID3 流程：
    1. 计算数据集的熵
    2. 计算依据每个特征分裂的条件熵
    3. 得出每个特征的信息增益: 熵 - 条件熵。 并取最大的IG
    4. 重复上述步骤构建子树分裂，直到无特征可分/熵为0/样本为0
- ID3 的局限性：
- 类别多的特征，信息增益总是大的，因为这样样本分的更纯
- 只能处理离散特征
- 容易过拟合，无剪枝机制，一直分到数据纯净
    > ID3 过拟合原因
        1. 结构层面分的过深，一直到样本纯净为止
        2. 信息增益机制是贪心算法，导致局部最优
        3. 贪心算法本身就不评估泛化能力
        4. 倾向于以类别多的特征来分类，极端情况下第一步以User_ID来分裂，熵直接为0，属于完全记忆数据而非学习

### 3. C4.5 决策树
- 核心思想与ID3 决策树相同，但指标使用信息增益率，解决了分裂偏好类别多的特征的问题
- C4.5 流程：
    1. 计算数据集的熵
    2. 计算依据每个特征分裂的条件熵
    3. 得出每个特征的信息增益
    4. 计算分裂信息
    5. 计算信息增益率并以最大值分裂
    6. 重复上述步骤构建子树分裂，直到无特征可分/熵为0/样本为0
    7. 剪枝
- 信息增益率
    - 用当前的特征的信息增益除以特征熵：
    \[
    GainRatio(D,A)=\frac{IG(D,A)}{H_A(D)}
    \]
        - D为数据集
        - A为划分数据集的特征
        - $H_A(D)$为特征的分裂信息，也叫特征熵。表示在数据集D中，特征A的经验熵
            > 也就是信息论中的随机变量的熵 $H(X)$。由于 A 的类别分布是在数据集D上的经验分布而非真实分布，因此不用 $H(A)$表示

- C4.5局限性
    - 贪心算法局部最优
    - 计算复杂
    - 树可能较深，噪声敏感

### 4. CART决策树
- CART通过不断二叉划分，使得子节点更纯或更稳定。
- CART 可以解决分类问题，也可以解决回归问题
- CART分类使用的分裂指标为基尼指数，选择基尼指数最小的
- CART回归使用的分裂指标为MSE

- CART流程：
    1. 遍历所有特征，穷举所有特征的所有二分裂情况
    2. 计算所有分裂的基尼指数或MSE
    3. 选择最优分裂节点
    4. 若满足停止条件则停止，否则递归构建子树
    5. 代价复杂度剪枝
- **CART 分类树：**
    - 对离散特征：
        1. 枚举所有二分裂的可能，含有 $k$ 种类别的特征可以产生 $2^{k-1}-1$ 种分裂可能
        2. 计算每种分裂后的加权节点基尼指数：
            \[
                Gini_{split}(X_j, t)
                =
                \frac{|D_L|}{|D|} Gini(D_L)
                +
                \frac{|D_R|}{|D|} Gini(D_R)
            \]
            - $\frac{|D_L|}{|D|}, \frac{|D_R|}{|D|}$ 表示分裂后左右的样本数占比
            - $Gini(D_L), Gini(D_R)$ 表示分裂后左右数据的基尼指数
            - 特征只用来分裂，不参与基尼指数计算，基尼指数的加权和计算都是对节点的样本数据计算的
        3. 取基尼指数最小的作为分裂点
    - 对连续特征：
        1. 将数值升序排序
        2. 在两两相邻数值间求中点作为分裂阈值，相邻数值相同处不产生分裂阈值
        3. 计算每种分裂后的加权节点基尼指数
        4. 取基尼指数最小的作为分裂点

- **CART 回归树：**
    - 回归树是用来预测连续数值变量的，本质是把特征空间分成多个区域，每个区域用一个常数来预测。
        1. 对所有离散特征或者连续特征枚举所有分裂点的可能
        2. 计算每种分裂后的节点损失：
            \[
                Loss_{split}(X_j, t)
                = Loss(D_L)
                + Loss(D_R)
            \]
            - $Loss(D_L), Loss(D_R)$ 表示分裂后左右节点的回归损失
            - 左右节点的回归损失常用SSE衡量：
                \[
                    SSE(D)=\sum_{i\in D}\left(y_i-\bar{y}_D\right)^2
                \]
            - 特征只用来分裂，不参与损失函数计算，损失的加权和计算都是对节点的样本数据计算的
        3. 取SSE最小的作为分裂点
    - 预测输出（叶子节点）：
        - 回归树在叶子节点输出该节点目标值均值：
            \[
                \hat{y}(x)=\bar{y}_{D_{\text{leaf}}}
            \]
            > CART 回归树计算分裂的损失时一般采用SSE，不需要对左右样本量加权。因为SSE是误差的总和，已经涵盖了样本数信息。如果使用MSE评估分裂结果，则需要加权。
### 5. 剪枝 Pruning
- 核心目的是减少过拟合，提升泛化能力。
- **预剪枝 / 早停**
    - 让树在生长过程中就停止。每个节点划分前评估是否能提升决策树的性能。
    - 常用方法：
        -   最大深度（max_depth）
        -   最小样本数（min_samples_split）
        -   最小叶节点样本数（min_samples_leaf）
        -   最小信息增益（min_gain）
    - 示例代码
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

- **后剪枝**
    - 生成完整决策树后从底往上检查每个子树。如果保留子树的误差比不保留的误差大，则不保留。

- **悲观误差剪枝**
    - 悲观误差剪枝是C4.5决策树采用的后剪枝方法。决策树的训练误差为 $\frac{e}{n}$，分类错误数 $/$ 样本数，悲观误差剪枝故意修正将误差放大，评估指标变为$\frac{e+0.5}{n}$, 从而惩罚了样本数较少的可能过拟合的叶节点。
    - 悲观误差剪枝只用训练集评估，通过统计方法用训练误差来估计未来误差。
    - 误差估计的原理：
        1. 叶节点中每个样本的预测结果只有对和错，因此错误数 $e$ 的分布是二项分布 $E \sim Bino(n,p)$。
        2. 采用训练误差 $\hat{p} = \frac{e}{n}$ 得出的是错误率的有偏点估计。因此目标需要改为采用一个置信上界 $e_{up}$ 作为保守的估计值，且真实误差数大概率不会超出这个范围：$P(E \leqslant e_{up}) = 1 - \alpha$
        3. 在样本数足够大(np > 5 且 nq > 5)的情况下，二项分布可近似正态分布 $E \approx N(np,npq)$
        4. 对正态分布标准化:
        $$Z = \frac{E - np}{\sqrt{npq}} \approx N(0,1)$$ 
        5. 正态分布是连续的。二项分布是离散的，失败次数为 $e$ 的点代表区间$[e-0.5,e+0.5]$的面积。因此要做连续性修正，X为对应的正态分布变量，使得：
        $$P(E \leqslant e_{up}) = P(X \leqslant e_{up} + 0.5)$$
        6. 因此C4.5决策树采用的错误率指标 $\frac{e+0.5}{n}$ 是基于二项分布的正态近似与连续性修正，对未来误差率构造的保守估计。

- **代价复杂度剪枝**
    - 代价复杂度剪枝是 CART 决策树采用的后剪枝方法。需要先生成最大树，再通过剪枝得到一系列子树，并用验证集/交叉验证选择最优子树。
    - 评估指标为代价复杂度 $R_\alpha(T)$，本质是带正则项的经验风险
    - 剪枝流程：
        1. 生成最大树
        2. 对所有内部节点计算，按该节点剪枝前后的经验风险和叶节点数
        3. 计算出所有内部节点的惩罚系数临界值，选择 $\alpha_t$ 最小的节点，将其以下的分支删除，使其成为叶节点
        4. 采用 weakest link 策略，在剪枝后的新树上重复步骤2-3，从而得到一系列嵌套子树
        5. 交叉验证找出误差最小的子树
    - CART 评估剪枝决策使用的目标函数为：
    \[
    R_\alpha(T) = R(T) + \alpha |T|
    \]
        - 经验风险 $R(T)$ 在分类树中最常采用错误率（偶尔用基尼指数，交叉熵）回归树中使用SSE。
        - $|T|$ 为叶节点数量，用来度量复杂度并给予惩罚
    - 惩罚系数临界值
        \[
        \alpha_t = \frac{R(t)-R(T_t)}{|T_t|-1}
        \]
        - 分子 \(R(t)-R(T_t)\)：把子树剪成一个叶节点后，经验风险增加了多少
        - 分母 \(|T_t|-1\)：剪枝减少了多少个叶节点
        - 因此 \(\alpha_t\) 表示每减少 1 个叶节点需要付出的误差增加的代价
        - 若设定的 $\alpha$ 小于该临界值，表示惩罚较弱，则保留子树更优

# 集成学习
### 1. 核心思想
- 用多个弱模型组合成一个强模型，这样可以降低方差和偏差，提高泛化能力。集成学习有Bagging和Boosting两种思路
### 2. Bagging
- 对训练集采取Bootstrap抽样法
- 并行多个模型（通常用不剪枝决策树，高方差模型）
- 对分类问题采取模型投票的结果，对回归问题采取平均值结果
> 什么是Bootstrap 自助法抽样
> 对原始数据集进行有放回的随机抽样，一次Bootstrap抽样结果中可能包含了相同的样本，没被抽到的样本叫做out-of-bag oob袋外样本。

> Bagging的关键目的在于降低方差。降低方差的证明如下:
> 令随机变量 \[ Z_b := \hat f^{(b)}(x) \] 则
> \[ \hat f_{\text{bag}}(x)=\frac{1}{B}\sum_{b=1}^B Z_b \] 一般地：
> \[\mathrm{Var}\left(\frac{1}{B}\sum_{b=1}^B Z_b\right) = \frac{1}{B^2}\left(\sum_{b=1}^B\mathrm{Var}(Z_b)+2\sum {1\le i<j\le B}\mathrm{Cov}(Z_i,Z_j)\right) \]
> 假设每个基学习器在 $x$ 的方差相同： \[ \mathrm{Var}(Z_b)=\sigma^2,\quad \forall b \]
> 假设任意两个基学习器的相关系数相同： \[ \mathrm{Corr}(Z_i,Z_j)=\rho,\quad i\ne j \]
因此协方差为： \[ \mathrm{Cov}(Z_i,Z_j)=\rho\sigma^2,\quad i\ne j \] 代入上式：
> \[ \mathrm{Var}\big(\hat f_{\text{bag}}(x)\big) = \frac{1}{B^2}\left(B\sigma^2+2\cdot\binom{B}{2}\rho\sigma^2\right)\] 也就是 $$\mathrm{Var}\big(\hat f_{\text{bag}}(x)\big) = \sigma^2\left(\rho+\frac{1-\rho}{B}\right) ,  0 \leq \rho \leq 1$$

> bootstrap抽样法
> - 通过**有放回**的重采样，来估计标准误、置信区间和方差。bootstrap 不依靠大样本，也不依赖正态分布假设（通过经验分布逼近总体分布）。
> - bootstrap 对每个重采样样本（集）计算统计量，其均值的均值可用于估计原统计量，其经验方差可用于估计标准误（经验方差自由度为B-1，B为bootstrap次数/抽样样本集数。
> - 如果原样本的容量为 \(n\)，那么一批就采样 \(n\) 个样本。某个样本一次未被采中的概率为
>   \[
>   1 - \frac{1}{n}
>   \]
>   采样 \(n\) 次都未被采中的概率为
>   \[
>   \left(1 - \frac{1}{n}\right)^n
>   \]
>   当 \(n \to \infty\) 时，
>   \[
>   \left(1 - \frac{1}{n}\right)^n \to e^{-1}
>   \]
>   因此 OOB（out-of-bag）样本占比约为 **36.8%**，被采中至少一次的样本占比约为 **63.2%**。

> Bagging为什么用bootstrap抽样法而不是随机子采样
> 1. 保持原训练集规模不变，数据少误差会变大。
> 2. 模拟从总体中重采样的效果（用样本当作总体），随机子采样则是从样本的子集中采样的。
> 3. 自带oob验证，没抽中的可以当验证集
> 4. 给每个样本随机增加权重/扰动。被重复抽中的权重大，没抽中的权重为0，可以消除偶然性降低方差（有的模型会因数据集改变而给出偏差大的结果，通过投票和平均可以消除这种不稳定性）

### 3. Boosting
- Boosting思想就是串行训练弱学习器，让后面的去修正前面的错误。
- 本质是函数空间里的梯度下降
- Boosting的关键是每一轮都减少bias，Bagging的关键在于减小方差

### 4. Bagging vs Boosting
- 表格

| 对比维度 | Bagging | Boosting |
|----------|---------|----------|
| 核心思想 | 多个模型独立训练后做平均 | 串行训练，后一个模型修正前一个模型的错误 |
| 训练方式 | 并行（Parallel） | 串行（Sequential） |
| 数据处理 | Bootstrap 有放回采样 | 改变样本权重 / 拟合残差 |
| 样本权重 | 相同 | 不同（错分样本权重更高） |
| 模型之间关系 | 相互独立 | 强依赖 |
| 主要目标 | 降低方差（Variance） | 降低偏差（Bias） |
| 是否容易过拟合 | 不容易 | 容易（需正则化控制） |
| 抗噪声能力 | 强 | 弱（尤其 AdaBoost） |
| 弱学习器（预测能力小优随机猜测） | 不需要（常用深树） | 必须使用弱学习器（浅树） |
| 特征随机选择 | Random Forest 中会使用 | 通常不使用（可加 subsample） |
| 代表算法 | Random Forest | AdaBoost / GBDT / XGBoost / LightGBM |
| 适合场景 | 低维数据，高方差模型、快速 baseline、特征密集，噪声多 | 追求高精度、复杂非线性关系 |
| 偏差-方差影响 | 主要降低 Variance | 主要降低 Bias（也可降低 Variance） |
| 集成方式 | 简单平均 / 投票 | 加权求和（Additive Model） |

- 为什么稀疏数据适合Boosting而不是Bagging
- 稀疏数据有用的特征少，随机特征子采样选不到有效的特征
- 随机森林每棵树都是贪心算法，难以学习高维稀疏空间的组合信号
- Boosting每轮都在拟合修复，有效特征会被强化



### 4. 随机森林
- 流程
    - Bootstrap采样
    - 随机选取若干个特征（特征随机子采样，可降低树之间的相关性），每个节点分裂时选取最优划分
    - 生成大量树后投票或者求均值

- 优点：
    - 不容易过拟合
    - 不需要标准化（分裂点只关心排序切分，阈值大小，不关心数值尺度）
    - 自动处理非线性
    - 抗噪声强
    - 可做特征选择（每次分裂都选择最大降低不纯度的特征，无效特征被选中概率小）
    - 并行
- 缺点：
    - 可解释性差
    - 模型大，推理慢
    - 对极端稀疏数据不如 boosting

### 5. Adaboost
- 核心思想是逐步提高被前一步分类错误的样本的权重，从而训练出一个强分类器
- 单样本误差⬆决定下一轮样本权重⬆
- 整体加权误差⬆决定当轮模型的权重⬇


- Adaboost分类器流程
    - 定义训练集标签 $y_i \in \{-1,+1\}$
    - 初始化**样本权重** $w_i^{(1)} = \frac{1}{n}, \quad i=1,2,\dots,n$，所有样本一样重要。
    - 在该权重下训练：计算所有可能分类器的加权分类误差，并找出误差最小的分类器 $\varepsilon_t=\sum_{i=1}^{n}w_i^{(t)}I$，$I$ 表示是否预测正确，预测正确则为1，否则为0

    - 计算该**弱分类器权重**：$ \alpha_t = \frac{1}{2} \ln \left( \frac{1-\varepsilon_t}{\varepsilon_t} \right)$
    本质是 $Ln$ (正确率/错误率)，代表该分类器的可信度
    - 更新**样本权重**$w_i^{(t+1)} = w_i^{(t)} \exp(-\alpha_t y_i h_t(x_i))$
        > $y_i h_t(x_i)$ 就是真实值和预测值相乘，因此其代表预测对为+1，预测错为-1，因此样本权重更新公式简写为：
        $$w_i^{(t+1)} = w_i^{(t)} e^{\pm \alpha_t}$$
        分类正确为 $-\alpha t$，分类错误为 $+\alpha t$
    - 将新的样本权重归一化：$$ w_i^{(t+1)} = \frac{ w_i^{(t+1)}}{\sum_{j=1}^{n} w_j^{(t+1)}}$$ 
    - 迭代得出最终强分类器 $F(x) = \sum_{t=1}^{T} \alpha_t h_t(x)$，也就是之前迭代过程中每个分类器的权重乘其投票结果+1或-1，强学习器的最终输出为 $Sign(F(x))$  
    - 分类器权重和误差的关系     
    <img src="pic/ada.png" width="100%">


- Adaboost回归流程
    - 初始化样本权重：$w_i^{(1)} = \frac{1}{n}$
    - 在当前权重下训练弱学习器（回归树或线性模型），得出损失最小的
    - 计算每个样本的绝对误差：$e_i^{(t)} = |y_i - f_t(x_i)|$
    - 误差归一化：$ \tilde{e}_i^{(t)} = \frac{ e_i^{(t)}}{\max_j e_j^{(t)}}$，把最大的误差当作标准1
        > 在分类情况下，单样本误差也就是 $I$，天然就是1或者0。
        > 让样本误差在[0,1]内，是为了让加权误差也在[0,1]内，从而权重系数$\beta_t =\frac{\varepsilon_t}{1 - \varepsilon_t}$的分母不会为负
    - 计算加权整体误差 $\varepsilon_t =\sum_{i=1}^{n}w_i^{(t)}\tilde{e}_i^{(t)}$
    - 计算模型权重系数 $\beta_t =\frac{\varepsilon_t}{1 - \varepsilon_t}$
    - 更新样本权重 $ w_i^{(t+1)}=w_i^{(t)}\beta_t^{(1 - \tilde{e}_i^{(t)})}
    $
    - 权重归一化
    - 迭代得出最终强分类器
- Adaboost API
    - 分类
    ```python
    from sklearn.ensemble import AdaBoostClassifier
    AdaBoostClassifier(
        estimator=None, # 基学习器，弱分类器对象，如DecisionTreeClassifier(max_depth=1)
        *,
        n_estimators=50, # 弱学习器数量，迭代轮数
        learning_rate=1.0, # 缩放每一轮弱学习器的贡献
        random_state=None
        # * 代表之后的参数不能传位置，必须写名字
    )
    ```
    - 回归
    ```python
    from sklearn.ensemble import AdaBoostRegressor
    AdaBoostRegressor(
        estimator=None,
        *,
        n_estimators=50,
        learning_rate=1.0,
        loss="linear",     # 损失函数：square，exponential：平方和指数惩罚，依次对大误差更敏感
        random_state=None
    )
    ```
    - 属性
    ```python
    
    model.estimators_       # 每一轮的弱学习器list
    model.estimator_weights_      # 每轮弱学习器权重，权重大说明该轮学习器可靠
    model.estimator_errors_       # 每轮的加权误差
    model.feature_importances_        # 特征重要性，基学习器为树的时候支持
    model.n_features_in_。      # 训练时的特征数量
    model.feature_names_in_     # 训练时的输入特征名
    model.score(X, y)

    # ⬇ 仅分类树
    model.classes_           # 类别信息
    model.n_classes_         # 类别信息
    ```
    - 方法
    ```python
    model.fit(X_train, y_train, sample_weight=None)
    y_pred = model.predict(X_test)
    proba = model.predict_proba(X_test)   # shape: (n_samples, n_classes) 分类概率，每一类的概率
    scores = model.decision_function(X_test)
    acc = model.score(X_test, y_test)       # model.socre 分类树用accuracy
    r2  = model.score(X_test, y_test)       # model.socre 回归树用R方
    ---
    # 查找和修改超参数，用于GridSearchCV、RandomizedSearchCV调参
    model.get_params()
    model.set_params(n_estimators=200, learning_rate=0.1)
    ``` 
    - staged_predict(X) 方法
    ```python  
    # staged_predict(X_test) 返回生成器: 每一轮的预测结果, 即每一轮前t个学习器的和。
    # 可观察模型随轮数增加的性能变化：训练多少轮最好

    # 需要用循环取：
    for y_pred in model.staged_predict(X_test):
    print(y_pred)
    

    # 用验证集找最佳轮数
    from sklearn.metrics import accuracy_score      # 回归则改为MSE或MAE

    scores = []

    for y_pred in model.staged_predict(X_val):      # 遍历生成器轮数，使用验证集的X算每一轮的y_pred
    acc = accuracy_score(y_val, y_pred)     # 依次返回每轮的准确率
    scores.append(acc)     

    best_n = scores.index(max(scores)) + 1

    # staged_predict_proba(X) 为每一轮的概率生成器，仅限分类
    ```
- Adaboost优缺点
    - 可以自动关注难样本，但极度怕噪声
    - 可解释性强，可以查看弱学习器的权重和误差
    - 训练目标是最小化指数损失函数，权重更新公式依赖于此，不能随便换损失函数，灵活性差
    - **不容易过拟合**？？？？

### 6. GBDT

- 核心思想是通过**梯度下降**逐步优化整体模型，每一轮去拟合当前模型的**负梯度（残差）**
- 弱学习器学习的是：当前模型预测值需要修正的方向
- 所有弱学习器的预测结果累加得到强学习器

- GBDT 二分类流程
    - 初始化模型，例如预测值设为常数：$$F_0(x)=\log\frac{p}{1-p}$$ $\bar{y}$ 数值上等于正样本占比， $p = \bar{y}$ 时，$Loss$ 最小
    - 损失函数为对数损失:\[\mathcal L = -\left[y \log p + (1-y)\log(1-p)\right]\] 对logLoss求负偏导，得到的梯度为：$r_i^{(1)} = y_i - \bar{y}$， 也就是 真实标签 - 预测概率
    - 训练第一棵树，使用 CART 拟合初始模型的残差，
    在所有可能的切分点中选择最优划分，使划分后每个区域内，
    用该区域残差的均值作为预测值时，残差的平方误差之和最小：
    $$\min \sum_{j=1}^{J} \sum_{x_i \in R_j} (r_i^{(1)} - \bar r_j)^2$$
    - 每个叶子节点输出该区域残差的均值，得到输出函数 $f^{(1)}(x)$
    - 更新模型：
      $$F_1(x) = F_0(x) + \eta f^{(1)}(x)$$

    - 计算新的残差：
      $$r_i^{(2)} = y_i - \sigma (F_1(x_i))$$

    - 训练第二棵树，拟合当前模型的残差，每次拟合的残差公式为：
          $$r_i = y_i - p_i , p_i = \sigma (F_{t-1}(x_i))$$

    - 重复上述步骤，不断迭代，最终得到强学习器：
      $$F_T(x) = F_0(x) + \eta \sum_{t=1}^{T} f_t(x)$$





- GBDT 回归流程
    - 初始化模型: 另预测值为一个常数，让 $Loss$ 最小$MSE$标准下为 $F_0(x) = \bar{y}$ 
    - 计算损失函数的负梯度/残差:
    $$r_i^{(1)}= - \left[\frac{\partial L_1(y_i,F_0(x_i))}{\partial F_0(x_i)}\right] = y_i - F_0(x_i) $$
    - 训练第一颗树，使用CART拟合初始模型的残差，找到残差的最优切分点，使拟合残差的平方误差最小：    $$\min \sum_{j=1}^{J} \sum_{x_i \in R_j} (r_i^{(1)} - \bar r_j)^2$$
    - 每个叶子节点输出该区域残差的均值，得到输出函数 $f^{(1)}(x)$
        > 因为取均值时可以让输出值的MSE最小
    - 更新模型：
    $$F_1(x_i) = F_0(x_i) + \eta f^{(1)}(x)$$
    - 训练第二颗树，拟合第一棵树的残差：
        $$r_i^{(2)} = y_i - F_1(x_i) $$
    - 迭代，最终得到强学习器
        > 使用MAE作为Loss时流程有变化
        > 对MSE：$\frac{1}{2}(y - F)^2$, 求负偏导为 $F-y$。
        > 对MAE：$|y-F|$，求偏导为
        > \[\frac{\partial L}{\partial F}=\begin{cases}-1 & y - F > 0 \\1 & y - F < 0\end{cases}
        \] $F = y$ 时取次梯度，但现实中通常取0.
        > 叶子节点输出时不取残差均值，而是中位数：是让Loss最小的前提下，求导后要求极值点满足$\Sigma sign(y - r_i) = 0$，因此 y 左边与右边的点数应该相等
        

        > 为什么GBDT对F求偏导
        > Loss本质上是对于模型参数的函数，在线性回归和神经网络里是对于w求偏导。GBDT中没有显式参数，真实的优化目标是树本身。
        > 由于无法对树的结构参数求导，因此在函数空间里优化$F(x_i)$

- 为什么 GBDT 的弱学习器必须是回归树
    - 因为拟合目标是连续值（负梯度），不是类别

- GBDT API

    - 回归
        ```python
        from sklearn.ensemble import GradientBoostingRegressor

        GradientBoostingRegressor(
            *,
            loss='squared_error',   # 还可以是absolute_error，huber和quantile
            alpha=0.9,  # 仅限huber和quantile
            learning_rate=0.1,      
            n_estimators=100,       # 树的数量
            subsample=1.0,          # 随机采样比例
            criterion='friedman_mse',   # 普通版为squared_error，frideman为改进MSE
            min_samples_split=2,
            min_samples_leaf=1,
            min_impurity_decrease=0.0,
            max_depth=3,
            ccp_alpha=0.0   # 树内部的复杂度剪枝
            random_state=None,  
            verbose=1,  # 输出训练过程：在控制台打印迭代轮数和损失
            n_iter_no_change=None,  # 早停参数：验证集多少次5️无提升则停止迭代
            validation_fraction=0.1,    # 早停使用的验证集比例
            tol=1e-4,   # 早停阈值
        )
        ```

    - 分类
        ```python
        from sklearn.ensemble import GradientBoostingClassifier

        GradientBoostingClassifier(
            *,
            loss='log_loss',   # 分类中只log损失函数
            learning_rate=0.1,
            n_estimators=100,
            criterion="friedman_mse",
            min_samples_split=2,
            min_samples_leaf=1,
            min_weight_fraction_leaf=0.0,
            max_depth=3,
            min_impurity_decrease=0.0,
            random_state=None,
            max_features=None,
            verbose=0,
            max_leaf_nodes=None,
            validation_fraction=0.1,
            n_iter_no_change=None,
            tol=1e-4,
            ccp_alpha=0.0
        )
        ```
    - warm_start参数的用法
        ```python
        # 创建模型，打开warm_start
        model = GradientBoostingRegressor(
        n_estimators=100,
        warm_start=True
        )
        # 第一次训练模型
        model.fit(X, y)

        # 第二次训练模型，接在第一次后面再训练100颗
        model.n_estimators = 200
        model.fit(X, y)
        ```


    - 属性
        ```python
        model.estimators_            # 每一轮的树
        model.n_estimators_          # 实际训练early stop时的树数量
        model.feature_importances_   # 特征重要性
        model.train_score_           # 每一轮训练loss
        model.n_features_in_
        model.feature_names_in_

        # ⬇ 分类
        model.classes_
        model.n_classes_
        ```
    - 方法
        ```python
        model.fit(X_train, y_train, sample_weight=None)

        y_pred = model.predict(X_test)

        s = model.score(X, y, sample_weight=None)   # 分类为accuracy，回归为R方

        proba = model.predict_proba(X_test)     # 分类专属。proba[i, k]表示第i个样本属于第k类的概率。二分类：proba[:,1]表示正类概率

        s = model.score(X, y, sample_weight=None)

        params = model.get_params(deep=True)    # 调参
        model.set_params(n_estimators=300,  learning_rate=0.05)

        staged_predict(X_val)
        staged_predict_proba(X)     # 二分类专属，逐轮输出概率矩阵
        ```
- GBDT 优缺点

    - 优点
        - 非线性拟合能力强
        - 可使用多种损失函数
        - 不需要特征标准化，可直接处理编码类别和数值
        - 对异常值不敏感，因为树按排序分裂，鲁棒性强

    - 缺点
        - 串行训练速度慢
        - 对超参数敏感：树的依赖关系，深树的步数和步伐的影响大
        - 容易过拟合：每棵树拟合前一轮的错误，导致噪声被放大。树模型本身高方差，局部拟合能力强，叠加后过于复杂。

### 7. XGBoost
- XGBoost依然是拟合树的残差/负梯度，但损失函数加入了正则化项：
$$ Obj = \sum \mathcal L(y_i,\hat{y}_i) + \sum 
\Omega (f_k)$$ 其中，$$\Omega (f) = \gamma T + \frac{1}{2} \lambda \sum \omega^2_j$$
    - $T$ 为叶节点数量
    - $\gamma$ 控制模型的复杂度，可表示每增加一个叶节点的成本
    - $\omega^2_j$ 为第 $j$ 个叶节点的输出值，也就是模型预测结果的残差值
    - $\lambda$ 为 L2 正则化项，该项在于惩罚残差的L2范数。
    > 1. 在Boosting算法中，叶节点输出值 $w$ 实际上就是模型参数，相当于线性回归里的 $\omega$ 或 $b$，因为CART树是一直进行二叉分裂，而Boosting将所有树的输出值/拟残差 相加，叶节点的输出值就是$\sum \omega_j I$。$I$ 是指示变量，表示是否分裂到正类还是负类，相当于特征，因此 $F(x) = \omega_1 I + \omega_2 I + ... $ 中的 $\omega_j$ 也就是模型参数。
    > 2. 叶节点的输出值如果大的话，代表残差大，下一个树就要针对该残差/ 该区域的样本 重点拟合，从而学到噪声导致过拟合。因此需要对输出值进行L2正则化惩罚
- 损失函数求解


    - XGBoost 是加法模型（additive model）：
    \[ \hat y_i^{(t)}=\hat y_i^{(t-1)}+f_t(x_i),\quad t=1,2 \dots,T \]

    其中：
    - \(f_t\) 是第 \(t\) 轮新增的一棵回归树（CART regression tree）
    - 树输出为分段常数（piecewise constant）：落到某个叶子就输出该叶子的权重
    最终模型：
    \[\hat y_i=\sum_{t=1}^{T} f_t(x_i)\]


    - 总体目标函数为：\[ \mathcal L=\sum_{i=1}^{n} l(y_i,\hat y_i) + \sum_{t=1}^{T}\Omega(f_t)
    \]

    - 对第 t 颗树，目标函数可以写为
    \[ \mathcal L^{(t)}=\sum_{i=1}^{n} l\Big(y_i,\hat y_i^{(t-1)}+f_t(x_i)\Big)+\Omega(f_t)\] \(\hat y^{(t-1)}\)是已知值，优化 $\hat{y_i}$ 相当于只优化本轮的树 \(f_t\)

    - 先对目标函数进行二阶泰勒展开，然后再求偏导。将$f_t(x_i)$视为增量$\Delta_i$，则单样本的损失为 \[l(y_i,\hat y_i^{(t-1)}+\Delta_i)\]在$\Delta_i$ = 0 处做二阶泰勒展开去拟合原函数
    - 定义一阶导为\[g_i=\left.\frac{\partial l(y_i,\hat y)}{\partial \hat y}\right|_{\hat y=\hat y_i^{(t-1)}}\] 二阶导为
    \[h_i=\left.\frac{\partial^2 l(y_i,\hat y)}{\partial \hat y^2}\right|_{\hat y=\hat y_i^{(t-1)}}\]则单样本二阶泰勒展开为；\[l(y_i,\hat y_i^{(t-1)}+\Delta_i)\approx l(y_i,\hat y_i^{(t-1)})+g_i\Delta_i+\frac12 h_i\Delta_i^2\]带回$\Delta_i$并进行样本求和，得到近似目标函数: 
    \[\mathcal L^{(t)}\approx \sum_{i=1}^{n}\Big[l(y_i,\hat y_i^{(t-1)})+g_i f_t(x_i)+\frac12 h_i f_t(x_i)^2\Big]+\Omega(f_t)\]
    - 优化目标为 $f_t(x_i)$，因此可将常数项全部剔除，并用叶节点输出值表示优化目标： $f_t(x_i)$ = $w_{q(x_i)}$。

        > $f_t(x_i)$ 表示的是第 $t$ 颗树的第 $i$ 个样本的输出值，用 $q(x_i)$ 代表该样本落入的叶子的编号。

      得到：\[ \tilde{\mathcal L}^{(t)}= \sum_{j=1}^{T}\left[ \sum_{i\in I_j} g_i w_j + \frac12 \sum_{i\in I_j} h_i w_j^2 \right]+\gamma T+\frac12\lambda \sum_{j=1}^{T} w_j^2\] 
    - 定义聚合量：
    \[G_j=\sum_{i\in I_j} g_i,\quad H_j=\sum_{i\in I_j} h_i\] 则目标最终变为：
    \[\tilde{\mathcal L}^{(t)}=\sum_{j=1}^{T}\left[G_j w_j + \frac12 (H_j+\lambda) w_j^2\right]+\gamma T\]
    - 最终目标函数对 $w_j$ 求偏导，得到最优叶子权重
    \[\frac{\partial \tilde{\mathcal L}^{(t)}}{\partial w_j}=G_j+(H_j+\lambda)w_j = 0\]
    \[w_j^*=-\frac{G_j}{H_j+\lambda} \]
        > 该偏导为0处，目标函数是极小值，因为二阶导$\frac{\partial^2 \tilde{\mathcal L}^{(t)}}{\partial w_j^2}=H_j+\lambda>0$
        
        > 该公式计算的是第j个叶子的最佳输出值，$G_j$ 表示落入第j个叶子的所有样本的一阶导数和，$H_j$表示二阶导数和
        回归问题：$g_i = \hat{y_i} - y_i , h_i = 1$
        二分类问题: $g_i = p_i - y_i , h_i = p_i(1-p_i)$

    - 把 \(w_j^*\) 代回可得到第 $t$ 轮的树的最小损失：
    \[\tilde{\mathcal L}^{(t)}(w^*)= -\frac12\sum_{j=1}^{T}\frac{G_j^2}{H_j+\lambda}+\gamma T\]也就是给定树结构时的评分

- 树的更新：训练一棵树并求出所有叶子 \(w_j^*\)，然后更新预测值：\[\hat y_i^{(t)}=\hat y_i^{(t-1)}+\eta f_t(x_i)\]
- 树的分裂：
    - Gain 表示 Loss 的下降量，Loss 用最小损失函数来计算
    - 考虑一个节点分裂前的 $G,H$，和损失：
    \[-\frac12\frac{G^2}{H+\lambda} + \gamma T\]

    - 分裂后左右子节点：$(G_L,H_L), (G_R,H_R)$ 和总损失：
    \[-\frac12\left(\frac{G_L^2}{H_L+\lambda}+\frac{G_R^2}{H_R+\lambda}\right) + \gamma(T+1)\]
    - 分裂会多一个叶子惩罚 \(\gamma\)，因此 Gain 为：
    \[Gain=\frac12\left(\frac{G_L^2}{H_L+\lambda}+\frac{G_R^2}{H_R+\lambda}-\frac{G^2}{H+\lambda}\right)-\gamma\]
    - Gain > 0，表示分裂后损失下降，则考虑分裂
- XGBoost 比 GBDT 的优势
    - 使用二阶梯度，收敛更快
    - 加入正则项，控制复杂度，改善过拟合
    - 自动学习最优叶子权重
    - 支持并行
        > 传统 GBDT 的分裂搜索依赖排序后的顺序扫描。XGBoost 基于可加的梯度统计量构建直方图，分裂计算可分块并行。
    - 支持缺失值自动处理
        > XGBoost 的分裂指标基于“可加的梯度统计量”，可以在计算 Gain 时同时优化缺失值流向；传统 GBDT 的 impurity 指标不具备这种可加结构，因此不能原生学习缺失路径。

- XGBoost API
    - 回归
    ```python
    from xgboost import XGBClassifier

    XGBClassifier(
        *,
        objective="binary:logistic",   # 回归：reg:squarederror(MSE)，reg:absoluteerror，reg:pseudohubererror(Huber); 分类: binary:logistic, multi:softprob
        n_estimators=100,               
        learning_rate=0.1,             
        max_depth=6,                    
        min_child_weight=1,             # 子节点样本二阶梯度和 Hi 的最小阈值，设置越大就越难分裂，可防止过拟合
        gamma=0.0,                      # 分裂所需的最小增益 Gain, 越大越不容易分裂, 防过拟合。也表示每多一个叶子需要付出的代价
        subsample=1.0,                  # 行采样比例，每棵树训练时随机使用的样本比例，引入随机性，降低方差
        colsample_bytree=1.0,           # 列采样比例，每棵树随机用部分特征
        colsample_bylevel=1.0,          # 列采样比例(按层)。每一层再随机采样特征
        colsample_bynode=1.0,           # 列采样比例(按节点)。每个分裂节点都随机采样特征
        reg_lambda=1.0,                 # L2正则λ。作用在叶子权重w_j上
        reg_alpha=0.0,                  # L1正则α。让叶子权重更稀疏
        tree_method="hist",             # 建树算法。常用：hist(快，默认推荐)，exact(贪心算法，精确但慢)，gpu_hist(GPU)
        random_state=None,         
        verbosity=1                     # 输出信息等级
    )
    ```
    - 方法和属性
    ```python
    #方法
    model.evals_result()    # 返回训练过程中每一轮的评估指标（用于画学习曲线）
    model.get_params()      # 获取全部模型参数（用于调参 / GridSearchCV）
    model.save_model("xgb.json")    # 保存模型
    model.load_model("xgb.json")    # 加载模型
    model.get_booster()      # 获取底层 Booster 模型对象（核心模型）

    #属性
    best_iter = model.best_iteration    # 早停后的最佳迭代轮数
    ```

### LightGBM
- 使用GBDT框架，以CART为基学习器。LightGBM算法更快有四个原因
- **互斥特征捆绑** EFB Exclusive Feature Bundling 
    - 在one-hot，稀疏数据，类别特征非常多的场景下，利用稀疏特征的互斥性，把多个特征压缩到一个特征中。
    - 前提：两个可合并的特征不能同时非0，多标签one-hot只有一个为1
    - 优点：在不损失信息的情况下大幅降低特征维度，降低了内存占用。
- 基于**梯度的单边采样** GOSS Gradient-based One-Side Sampling
    - 训练每棵树时，不用全部样本。按$g_i$对样本排序，规定一定比例为大梯度样本并全部保留，从剩余小梯度样本中抽取一部分再放大权重来代表所有。
    - 优点：在不降低精度的前提下，减少样本数量，提高训练速度。
    - 缺点：大梯度样本可能是噪声，这样的样本每轮都在被持续拟合，导致树长得很深且很像，从而局部过拟合，不像bagging可以降方差。数据的分布也和真实分布不一样了，泛化能力差。小数据样本中会信息丢失。
- **Leaf wise**
    - GBDT和XGBoost是level wise, 树的每一层都同时分裂，树的宽度会很宽。leaf wise则是每次选择当前所有合法的叶子中“分裂收益最大”的那个叶子进行分裂，，树会变成不对称的。
    - 在level wise中只要Gain是正数就会分裂，leaf wise则是只分裂Gain最大的那个，所以每一步都会让损失下降得更多，在最终叶子数相同的情况下整体收益更大且收敛更快。
    - 优点：相同叶数下训练误差/损失更低，收敛更快。减少无效分裂，计算效率高。把数的深度用在复杂区域，对非均匀样本和局部复杂模式友好。
    - 缺点：贪心算法更容易过拟合。有时误差大的样本是噪声，有时样本数少的叶子分裂后的Gain里分母$H_i$偏小，只要分子$G_i$有一点噪声，就更容易让Loss变大。需要限制最大深度，和最小分裂Gain。此外，限制一个叶子最少样本数，可以防止出现一条只含少数样本的超深路径。
- **Histogram 直方图算法**
    - 传统算法对一个特征从小到大排序，俩俩之间做候选切分点
    - Histogram 将连续值分成几个桶 bin，然后对桶找切分点，计算每个桶之间的$G_i$和$H_i$
        > 只要桶足够多，就可以逼近连续情况，不会影响精确度，相当于使用分段的常数去近似连续函数。
    - 在连续特征多，高维大数据的情况下Histogram提升明显
        > 对连续特征做数值分桶，对离散特征则是做最优类别分组，转化为二分切分问题。将$\frac{\sum G_i}{\sum H_i}$ 相近的类别分到一组， 对高基数类别例如user_id适合做Histogram
    - 特点：内存占用小，算的快。但极端分布时会让极端值信息损失。

### CatBoost
- 使用GBDT框架，专门强化处理类别特征，与XGBoost同样的二阶优化。

- 有序 Boosting


- 对称树


- CatBoost 优化了特征处理， 且不产生Prediction Shift问题
    > Prediction Shift表示训练和预测的分布不一致，因为训练阶段的样本的特征或梯度里带了标签的信息（不是数据泄露）。
- CatBoost解决了target encoding 的数据泄露问题
    - target encoding对每个样本的类别特征采用该类别对应的标签均值来编码，使用标签构造特征会造成数据泄露。CatBoost采用历史滚动平均解决泄漏问题：对样本随机排序，第i个样本的类别特征只用前i-1个样本的标签均值来计算，也就是说相同类别下该特征的编码浮点数可能不同。
- Catboost 解决了Prediction Shift问题
- Prediction Shift表示训练和预测的分布不一致，因为训练阶段的样本的特征或梯度里带了标签的信息（不是数据泄露）

- CatBoost 使用 target encoding来编码，也就是使用类别的标签的均值，但为了防止Prediction Shift，所以就用历史滚动平均：对样本随机排序，第i个样本的类别特征只用前i-1个样本的标签均值来计算，也就是说相同类别下该特征的编码浮点数可能不同。
    >用K-fold也可以避免prediction shift，比如第2折的类别特征就用第1，3，4，5折的标签均值来编码
- 
    
    
    而在GBDT中，这轮样本需要预测的残差值由上一轮样本训练得来，





