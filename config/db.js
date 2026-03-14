import { Sequelize } from 'sequelize'

const sequelize = new Sequelize('auth_db', 'root', 'Gopp1504++', {
  host: 'localhost',
  dialect: 'mysql',
})

export default sequelize
