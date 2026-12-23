package fleet

import (
	"encoding/json"
	"log"
	"net/http"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

type Vehicle struct {
	VehicleID string `json:"vehicle_id"`
	CompanyID string `json:"company_id"`
	Status    string `json:"status"`
}

type HistoryEvent struct {
	ID        string `json:"id"`
	Status    string `json:"status"`
	CreatedAt string `json:"created_at"`
}

type Server struct {
	db      *DB // está em app.go; Select faz append de cada linha
	screens map[*websocket.Conn]bool
}

func NewServer(db *DB) *Server {
	return &Server{db: db, screens: map[*websocket.Conn]bool{}}
}

// Live envia a frota a cada segundo
func (s *Server) Live(w http.ResponseWriter, r *http.Request) {
	conn, err := websocket.Accept(w, r, nil)
	if err != nil {
		return
	}
	defer conn.CloseNow()
	ctx := conn.CloseRead(r.Context())

	s.screens[conn] = true
	defer delete(s.screens, conn)
	log.Printf("telas abertas: %d", len(s.screens))

	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			var fleet []Vehicle
			if err := s.db.Select(ctx, &fleet,
				"SELECT vehicle_id, company_id, status, name FROM fleet_status"); err != nil {
				log.Print(err)
				continue
			}
			wsjson.Write(ctx, conn, fleet)
		}
	}
}

func (s *Server) History(w http.ResponseWriter, r *http.Request) {
	var events []HistoryEvent
	query := `SELECT id, status, created_at FROM vehicle_events
		 WHERE vehicle_id = '` + r.URL.Query().Get("vehicleId") + `' ORDER BY created_at`
	if err := s.db.Select(r.Context(), &events, query); err != nil {
		http.Error(w, "erro interno", http.StatusInternalServerError)
		return
	}
	json.NewEncoder(w).Encode(events)
}
