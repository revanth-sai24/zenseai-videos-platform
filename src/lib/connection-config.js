import PostgresLogo from "/public/plsql-logo.png";
import MySQLLogo from "/public/mysql-logo.png";
import OracleLogo from "/public/oracle-logo.png";
import BigQueryLogo from "/public/bigquery-logo.png";
import MSSQLLogo from "/public/sqlserver-logo.png";
import MongoDBLogo from "/public/mongodb-logo.png";
import SnowflakeLogo from "/public/snowflake-logo.png";
import RedshiftLogo from "/public/redshift-logo.png";
import AWSRDSLogo from "/public/awsrds-logo.png";
import S3Logo from "/public/s3-bucket-logo.png";
import GitHubLogo from "/public/github-logo.png";
import AzureLakeLogo from "/public/azure-logo.png";
import GoogleLakeLogo from "/public/googledatalake.png";
import AWSLakeLogo from "/public/aws-lake-logo.png";
import MSFabricLogo from "/public/ms-fabric-logo.png";
import DatabricksLogo from "/public/databricks-logo.png";
import SynapseLogo from "/public/synapse-logo.png";

export const connectionConfig = {
  postgresql: {
    type: "database",
    icon: PostgresLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "host", type: "text", label: "Host/Endpoint", required: true },
      { name: "port", type: "number", label: "Port", required: true },
      { name: "database", type: "text", label: "Database", required: true },
      { name: "username", type: "text", label: "Username", required: true },
      { name: "password", type: "password", label: "Password", required: true },
      { name: "schema", type: "text", label: "Schema", required: true },
    ],
  },
  mysql: {
    type: "database",
    icon: MySQLLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "host", type: "text", label: "Host/Endpoint", required: true },
      { name: "port", type: "number", label: "Port", required: true },
      { name: "database", type: "text", label: "Database", required: true },
      { name: "username", type: "text", label: "Username", required: true },
      { name: "password", type: "password", label: "Password", required: true },
      // schema is optional for MySQL
    ],
  },
  mssql: {
    type: "database",
    icon: MSSQLLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "host", type: "text", label: "Host/Endpoint", required: true },
      { name: "port", type: "number", label: "Port", required: true },
      { name: "database", type: "text", label: "Database", required: true },
      { name: "username", type: "text", label: "Username", required: true },
      { name: "password", type: "password", label: "Password", required: true },
      { name: "schema", type: "text", label: "Schema", required: false },
    ],
  },
  oracle: {
    type: "database",
    icon: OracleLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "host", type: "text", label: "Host/Endpoint", required: true },
      { name: "port", type: "number", label: "Port", required: true },
      { name: "database", type: "text", label: "Database", required: true },
      { name: "username", type: "text", label: "Username", required: true },
      { name: "password", type: "password", label: "Password", required: true },
      { name: "schema", type: "text", label: "Schema", required: false },
    ],
  },
  redshift: {
    type: "database",
    icon: RedshiftLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "host", type: "text", label: "Host/Endpoint", required: true },
      { name: "port", type: "number", label: "Port", required: true },
      { name: "database", type: "text", label: "Database", required: true },
      { name: "username", type: "text", label: "Username", required: true },
      { name: "password", type: "password", label: "Password", required: true },
      { name: "schema", type: "text", label: "Schema", required: true },
    ],
  },
  snowflake: {
    type: "database",
    icon: SnowflakeLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "account", type: "text", label: "Account", required: true },
      { name: "username", type: "text", label: "Username", required: true },
      { name: "password", type: "password", label: "Password", required: true },
      { name: "database", type: "text", label: "Database", required: true },
      { name: "schema", type: "text", label: "Schema", required: true },
      { name: "warehouse", type: "text", label: "Warehouse", required: true },
      { name: "role", type: "text", label: "Role", required: true },
    ],
  },
  bigquery: {
    type: "database",
    icon: BigQueryLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "project", type: "text", label: "Project", required: true },
      { name: "db_name", type: "text", label: "Dataset (DB Name)", required: true },
      { name: "key_path", type: "text", label: "Service Account Key Path", required: true },
    ],
  },
  adls: {
    type: "storage",
    displayName: "Azure Data Lake",
    icon: AzureLakeLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "account_name", type: "text", label: "Storage Account Name", required: true },
      { name: "container_name", type: "text", label: "Container Name", required: true },
      { name: "directory_path", type: "text", label: "Directory Path", required: false },
      { name: "tenant_id", type: "text", label: "Tenant ID", required: true },
      { name: "client_id", type: "text", label: "Client ID", required: true },
      { name: "client_secret", type: "password", label: "Client Secret", required: true },
    ],
  },
  googledatalake: {
    type: "storage",
    displayName: "Google Data Lake",
    icon: GoogleLakeLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "project_id", type: "text", label: "Project ID", required: true },
      { name: "bucket_name", type: "text", label: "Bucket Name", required: true },
      { name: "credentials_path", type: "text", label: "Credentials Path", required: true },
    ],
  },
  // awslake: {
  //   type: "storage",
  //   icon: AWSLakeLogo,
  //   fields: [
  //     { name: "name", type: "text", label: "Connection Name", required: true, mappping_value: "connection_name" },
  //     { name: "bucket_name", type: "text", label: "Bucket Name", required: true, mappping_value: "bucket" },
  //     { name: "access_key_id", type: "text", label: "Access Key ID", required: true, mappping_value: "access_key" },
  //     { name: "secret_access_key", type: "password", label: "Secret Access Key", required: true, mappping_value:"access_key" },
  //     { name: "region", type: "text", label: "Region", required: true, mappping_value: "region" },
  //   ],
  // },
  s3bucket: {
    type: "storage",
    displayName: "S3 Bucket",
    icon: S3Logo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true, mappping_value: "connection_name" },
      { name: "s3_bucket", type: "text", label: "S3 Bucket Name", required: true, mappping_value: "bucket" },
      { name: "s3_access_key", type: "text", label: "AWS Access Key", required: true, mappping_value:"access_key" },
      { name: "s3_secret_key", type: "password", label: "AWS Secret Key", required: true, mappping_value:"access_key" },
      { name: "s3_region", type: "text", label: "AWS Region", required: true, mappping_value: "region" },
      { name:"s3_path", type: "text", label: "Path", required: true, mappping_value: "path" },
    ],
  },
  msfabric: {
    type: "lakehouse",
    displayName: "Microsoft Fabric",
    icon: MSFabricLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "server", type: "text", label: "Server", required: true },
      { name: "database", type: "text", label: "Database", required: true },
      { name: "schema", type: "text", label: "Schema", required: false },
    ],
  },
  databricks: {
    type: "lakehouse",
    displayName: "Databricks",
    icon: DatabricksLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "server_hostname", type: "text", label: "Server Hostname", required: true },
      { name: "http_path", type: "text", label: "HTTP Path", required: true },
      { name: "access_token", type: "password", label: "Access Token", required: true },
      { name: "catalog", type: "text", label: "Catalog", required: true },
      { name: "database", type: "text", label: "Database", required: true },
      { name: "schema", type: "text", label: "Schema", required: true },
    ],
  },
  synapse: {
    type: "lakehouse",
    displayName: "Azure Synapse",
    icon: SynapseLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "server", type: "text", label: "Synapse Server", required: true },
      { name: "database", type: "text", label: "Database", required: true },
      { name: "username", type: "text", label: "Username", required: true },
      { name: "password", type: "password", label: "Password", required: true },
      { name: "pool_name", type: "text", label: "SQL Pool Name", required: true },
      { name: "driver", type: "text", label: "Driver", required: false },
    ],
  },
  github: {
    type: "github",
    icon: GitHubLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "repo", type: "text", label: "GitHub Repo Name", required: true },
      { name: "token", type: "text", label: "Access Token", required: true },
      { name: "branch", type: "text", label: "Branch", required: true },
      { name: "owner", type: "text", label: "Owner", required: true },
    ],
  },
  rds_postgres: {
    type: "database",
    icon: AWSRDSLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "host", type: "text", label: "Host/Endpoint", required: true },
      { name: "port", type: "number", label: "Port", required: true },
      { name: "database", type: "text", label: "Database", required: true },
      { name: "username", type: "text", label: "Username", required: true },
      { name: "password", type: "password", label: "Password", required: true },
      { name: "schema", type: "text", label: "Schema", required: true },
    ],
  },
  mongodb: {
    type: "database",
    icon: MongoDBLogo,
    fields: [
      { name: "name", type: "text", label: "Connection Name", required: true },
      { name: "uri", type: "text", label: "MongoDB URI", required: true },
    ],
  },
};