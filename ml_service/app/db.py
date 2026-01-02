import psycopg2

def get_connection():
    return psycopg2.connect(
        host="localhost",
        database="shopping_cart1",
        user="postgres",
        password="1234"
    )
