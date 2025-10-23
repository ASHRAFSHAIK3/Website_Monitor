from PyInstaller.utils.hooks import collect_data_files

# This hook collects the 'data' folder (which contains the public_suffix_list.dat)
# from the 'whois' module and ensures it is bundled into the PyInstaller build.
# This prevents the FileNotFoundError when the executable runs.
datas = collect_data_files('whois')