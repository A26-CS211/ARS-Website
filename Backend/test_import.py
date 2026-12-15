import os
import sys

# Test logic:
# D:\Project\ARS-Website\Backend\model\main.py
# If main.py runs, __file__ is D:\Project\ARS-Website\Backend\model\main.py
# dirname is D:\Project\ARS-Website\Backend\model

current_dir = r"D:\Project\ARS-Website\Backend\model"
server_data_dir = os.path.join(current_dir, "server_data")

# What main.py does:
# sys.path.insert(0, server_data_dir) -> sys.path[0] is D:\Project\ARS-Website\Backend\model\server_data
# then "from server_data import recommender"

# Python looks for 'server_data' module. It searches in sys.path.
# Does 'D:\Project\ARS-Website\Backend\model\server_data' contain a package named 'server_data'? No, it contains 'recommender.py'.

# If we do:
sys.path.insert(0, current_dir)
# Now 'server_data' is a sub-folder of 'current_dir', which is in sys.path.
# Python can now import 'server_data'.
try:
    from server_data import recommender
    print("Success")
except ImportError as e:
    print(f"Failed: {e}")
