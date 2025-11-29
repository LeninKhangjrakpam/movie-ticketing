import SchemaDiagram from "./SchemaLayout";
import SchemaDiagram1 from "./SchemaLayout1";

export default() => {
    const tables = [
      {
        id: 'users',
        tableName: 'Users',
        fields: [
          { name: 'id', type: 'uuid PRIMARY KEY' },
          { name: 'email', type: 'VARCHAR(255)' },
          { name: 'name', type: 'VARCHAR(100)' },
          { name: 'created_at', type: 'TIMESTAMP' }
        ]
      },
      {
        id: 'posts',
        tableName: 'Posts',
        fields: [
          { name: 'id', type: 'uuid PRIMARY KEY' },
          { name: 'user_id', type: 'uuid FOREIGN KEY' },
          { name: 'title', type: 'VARCHAR(255)' },
          { name: 'content', type: 'TEXT' }
        ]
      }
    ];
  
    const connections = [
      { from: 'users', to: 'posts' }
    ];
  
    return (
      <div style={{
        width: "100vw",
        height: "100vh",
      }}>
        <SchemaDiagram1 tables={tables} connections={connections} />
        {/* <SchemaDiagram tables={tables} connections={connections} /> */}
      </div>
    );
  };