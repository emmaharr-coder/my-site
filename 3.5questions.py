import numpy as np
rng = np.random.default_rng(seed=0)
n = 100_000
total_a = rng.poisson(15, n) + rng.poisson(33, n)
total_b = rng.poisson(10, n) + rng.poisson(47, n)
print((total_b > total_a).mean())

rng = np.random.default_rng(seed=0)
n = 100_000
total_a = rng.poisson(20, n) + rng.poisson(39, n)
total_b = rng.poisson(11, n) + rng.poisson(51, n)

rng = np.random.default_rng(seed=0)
n = 100_000
total_a = rng.poisson(24, n) + rng.poisson(39, n)
total_b = rng.poisson(15, n) + rng.poisson(46, n)
print((total_b > total_a).mean())

import numpy as np
rng = np.random.default_rng(seed=0)
n = 100_000
total_a = rng.poisson(20, n) + rng.poisson(38, n)
total_b = rng.poisson(12, n) + rng.poisson(49, n)
print((total_b > total_a).mean())

rng = np.random.default_rng(seed=0)
n = 100_000
total_a = rng.poisson(22, n) + rng.poisson(38, n)
total_b = rng.poisson(14, n) + rng.poisson(52, n)
print((total_b - total_a).mean())

rng = np.random.default_rng(seed=0)
n = 100_000
total_a = rng.poisson(17, n) + rng.poisson(37, n)
total_b = rng.poisson(11, n) + rng.poisson(48, n)
print((total_b - total_a).mean())