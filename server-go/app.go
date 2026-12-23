package fleet

import (
	"context"

	"github.com/jmoiron/sqlx"
	"github.com/jmoiron/sqlx/reflectx"
	_ "github.com/lib/pq"
)

type DB struct{ conn *sqlx.DB }

func Open(url string) (*DB, error) {
	conn, err := sqlx.Open("postgres", url)
	if err != nil {
		return nil, err
	}
	// Liga cada coluna ao campo com a mesma tag json
	conn.Mapper = reflectx.NewMapper("json")
	return &DB{conn: conn}, nil
}

// Select faz append de cada linha em dest
func (d *DB) Select(ctx context.Context, dest any, query string, args ...any) error {
	return d.conn.SelectContext(ctx, dest, query, args...)
}
