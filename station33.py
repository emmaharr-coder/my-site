# run along 1
import numpy as np
rng = np.random.default_rng(seed=42)
n = 100_000

rate = rng.uniform(20, 60, size=n)    # parent first: patients per week
time = rng.gamma(400, 1/rate)         # child second: one time for each simulated rate

for i in range(10):
    print(i + 1, round(rate[i], 1), round(time[i], 1))

print((time > 15).mean())                # P(trial takes more than 15 weeks)  ~ 0.17
print(time.mean())                       # expected recruiting time           ~ 11.0 weeks
print(np.quantile(time, [0.05, 0.95]))   # 90% plausible range                ~ [6.8, 18.2]

# run along 2
rng = np.random.default_rng(seed=3)
n = 100_000

promo = rng.binomial(1, 0.5, size=n)          # parent: 1 = promo day
lam = np.where(promo == 1, 60, 30)            # the dial: 60 on promo days, 30 otherwise
arrivals = rng.poisson(lam)                   # child: one draw per row, using that row's dial

print(arrivals.mean())                        # ~ 45
print((arrivals >= 50).mean())                # P(at least 50 customers) ~ 0.46
print(((arrivals >= 40) & (arrivals <= 50)).mean())   # P(between 40 and 50) ~ 0.08

# run along 3a
rng = np.random.default_rng(seed=8)
store_a = rng.normal(220, 30, size=n)
store_b = rng.normal(160, 20, size=n)
total = store_a + store_b                  # deterministic child: plain arithmetic, row by row

print(np.quantile(total, 0.95))            # stock this much and you cover 95% of days: ~ 439

# run along 3b
rng = np.random.default_rng(seed=7)
n = 100_000

demand = rng.poisson(190, size=n)          # parent
sold   = np.minimum(demand, 182)           # deterministic child: plain arithmetic
shows  = rng.binomial(sold, 0.93)          # random child, one draw per row

print((shows >= 175).mean())               # P(flight full)      ~ 0.042
print((shows > 175).mean())                # P(bumping needed)   ~ 0.019

#skill test
rng = np.random.default_rng(seed=3)
n = 100_000

promo = rng.binomial(1, 0.35, size=n)          # parent: 1 = promo day
lam = np.where(promo == 1, 45, 26)            # the dial: 60 on promo days, 30 otherwise
arrivals = rng.poisson(lam)                   # child: one draw per row, using that row's dial

print(arrivals.mean())                        # ~ 45


rng = np.random.default_rng(seed=0)
first = rng.binomial(1, 0.54, size=100_000)
lam = np.where(first == 1, 58, 24)
x = rng.poisson(lam)
print((x >= 37).mean())

rng = np.random.default_rng(seed=0)
first = rng.binomial(1, 0.39, size=100_000)
p = np.where(first == 1, 0.60, 0.37)
x = rng.binomial(50, p)
print((x >= 24).mean())

rng = np.random.default_rng(seed=0)
demand = rng.poisson(45, size=100_000)
sold = np.minimum(demand, 43)
shows = rng.binomial(sold, 0.93)
print((shows >= 38).mean())

rng = np.random.default_rng(seed=8)
store_a = rng.normal(217, 21, size=100_000)
store_b = rng.normal(195, 30, size=100_000)
total = store_a + store_b                  # deterministic child: plain arithmetic, row by row

print(np.quantile(total, 0.90))            # stock this much and you cover 95% of days: ~ 439