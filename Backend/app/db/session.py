import psycopg2
import os

def get_connection():
    return psycopg2.connect(
        host="localhost",
        database="shopping_cart1",
        user="postgres",
        password="1234"
    )

def get_db():
    return get_connection()
