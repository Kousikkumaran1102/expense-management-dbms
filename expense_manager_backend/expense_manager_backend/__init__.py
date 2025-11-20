# Use PyMySQL as MySQLdb replacement on Windows where mysqlclient may be hard to build
try:
	import pymysql
	pymysql.install_as_MySQLdb()
except Exception:
	# If pymysql is not installed yet, we'll fall back to mysqlclient if available.
	pass

