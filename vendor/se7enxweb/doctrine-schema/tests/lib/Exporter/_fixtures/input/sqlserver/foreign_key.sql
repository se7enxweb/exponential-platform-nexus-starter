CREATE TABLE my_main_table (
  id INT IDENTITY(1,1) NOT NULL,
  name NVARCHAR(255),
  PRIMARY KEY (id)
);

CREATE TABLE my_secondary_table (
  id INT IDENTITY(1,1) NOT NULL,
  main_id INT NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_my_secondary_table_id_main
    FOREIGN KEY (main_id) REFERENCES my_main_table (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE INDEX fk_my_secondary_table_id_main ON my_secondary_table (main_id);
