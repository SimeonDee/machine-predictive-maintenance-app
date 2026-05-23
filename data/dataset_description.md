# NASA C-MAPSS Turbofan Engine Degradation Simulation Dataset

## Source

- **Dataset name**: NASA C-MAPSS (Commercial Modular Aero-Propulsion System Simulation) Turbofan Engine Degradation
- **Kaggle URL**: <https://www.kaggle.com/datasets/behrad3d/nasa-cmaps>
- **Original source**: NASA Prognostics Center of Excellence (PCoE)

## Citation

> A. Saxena, K. Goebel, D. Simon, and N. Eklund, "Damage Propagation Modeling for Aircraft Engine Run-to-Failure Simulation", in the Proceedings of the 1st International Conference on Prognostics and Health Management (PHM08), Denver CO, Oct 2008.

## Description

The C-MAPSS dataset consists of simulated turbofan engine degradation trajectories. Each time series represents a different engine from a fleet of the same type. Engines start with varying degrees of initial wear (considered normal, not a fault). Three operational settings substantially affect engine performance.

- **Training data**: Each engine runs from normal operation through to system failure. The fault grows in magnitude until failure.
- **Test data**: Each engine's time series ends some time before failure. The task is to predict the Remaining Useful Life (RUL) — the number of operational cycles remaining before failure.
- **RUL files**: Provide the true RUL value at the last cycle in each test engine's time series.

The data is contaminated with sensor noise to simulate real-world conditions.

## File Listing

| File | Description | Rows | Units |
|------|-------------|------|-------|
| `train_FD001.txt` | Training data — 1 operating condition, 1 fault mode (HPC degradation) | 20,631 | 100 |
| `test_FD001.txt` | Test data for FD001 | 13,096 | 100 |
| `RUL_FD001.txt` | True RUL values for test engines in FD001 | 100 | 100 |
| `train_FD002.txt` | Training data — 6 operating conditions, 1 fault mode | 53,759 | 260 |
| `test_FD002.txt` | Test data for FD002 | 33,991 | 259 |
| `RUL_FD002.txt` | True RUL values for test engines in FD002 | 259 | 259 |
| `train_FD003.txt` | Training data — 1 operating condition, 2 fault modes (HPC + Fan) | 24,720 | 100 |
| `test_FD003.txt` | Test data for FD003 | 16,596 | 100 |
| `RUL_FD003.txt` | True RUL values for test engines in FD003 | 100 | 100 |
| `train_FD004.txt` | Training data — 6 operating conditions, 2 fault modes | 61,249 | 249 |
| `test_FD004.txt` | Test data for FD004 | 41,214 | 248 |
| `RUL_FD004.txt` | True RUL values for test engines in FD004 | 248 | 248 |
| `readme.txt` | Original NASA dataset description | — | — |
| `Damage Propagation Modeling.pdf` | Reference paper (PHM08) | — | — |

## Schema (26 columns)

All data files (train/test) are space-delimited with **no header row** and 26 columns:

| Column | Name | Description |
|--------|------|-------------|
| 1 | `unit_id` | Engine unit number (integer identifier) |
| 2 | `cycle` | Time, in operational cycles |
| 3 | `op_setting_1` | Operational setting 1 (flight altitude related) |
| 4 | `op_setting_2` | Operational setting 2 (Mach number related) |
| 5 | `op_setting_3` | Operational setting 3 (throttle resolver angle related) |
| 6 | `sensor_1` | Total temperature at fan inlet (°R) |
| 7 | `sensor_2` | Total temperature at LPC outlet (°R) |
| 8 | `sensor_3` | Total temperature at HPC outlet (°R) |
| 9 | `sensor_4` | Total temperature at LPT outlet (°R) |
| 10 | `sensor_5` | Pressure at fan inlet (psia) |
| 11 | `sensor_6` | Total pressure in bypass-duct (psia) |
| 12 | `sensor_7` | Total pressure at HPC outlet (psia) |
| 13 | `sensor_8` | Physical fan speed (rpm) |
| 14 | `sensor_9` | Physical core speed (rpm) |
| 15 | `sensor_10` | Engine pressure ratio (P50/P2) |
| 16 | `sensor_11` | Static pressure at HPC outlet (psia) |
| 17 | `sensor_12` | Ratio of fuel flow to Ps30 (pps/psi) |
| 18 | `sensor_13` | Corrected fan speed (rpm) |
| 19 | `sensor_14` | Corrected core speed (rpm) |
| 20 | `sensor_15` | Bypass ratio |
| 21 | `sensor_16` | Burner fuel-air ratio |
| 22 | `sensor_17` | Bleed enthalpy |
| 23 | `sensor_18` | Demanded fan speed (rpm) |
| 24 | `sensor_19` | Demanded corrected fan speed (rpm) |
| 25 | `sensor_20` | HPT coolant bleed (lbm/s) |
| 26 | `sensor_21` | LPT coolant bleed (lbm/s) |

**RUL files** contain a single column: the true Remaining Useful Life (integer cycles) for each test engine.

## Key Statistics

| Subset | Operating Conditions | Fault Modes | Train Engines | Test Engines | Total Train Rows | Total Test Rows |
|--------|---------------------|-------------|---------------|--------------|-----------------|-----------------|
| FD001 | 1 (Sea Level) | 1 (HPC Degradation) | 100 | 100 | 20,631 | 13,096 |
| FD002 | 6 | 1 (HPC Degradation) | 260 | 259 | 53,759 | 33,991 |
| FD003 | 1 (Sea Level) | 2 (HPC + Fan Degradation) | 100 | 100 | 24,720 | 16,596 |
| FD004 | 6 | 2 (HPC + Fan Degradation) | 249 | 248 | 61,249 | 41,214 |

**Grand total**: 160,359 training rows + 104,897 test rows = **265,256 rows** across all subsets.

## Target Variable: Remaining Useful Life (RUL)

- **Definition**: RUL is the number of operational cycles remaining before engine failure.
- **In training data**: RUL can be derived as `RUL = max_cycle_for_unit - current_cycle`. The last cycle for each unit in the training set is the failure point (RUL = 0).
- **In test data**: The true RUL at the last recorded cycle is provided in the corresponding `RUL_FDxxx.txt` file.
- **Prediction task**: Given a test engine's operational history up to some cycle, predict how many cycles remain before failure.
