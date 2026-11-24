import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { useGetSetByIdQuery } from '../../api/api'
import { addItem } from '../../store/slices/cartSlice'
import pageStyles from '../../styles/page.module.css'

export default function SetDetail() {
  const { id } = useParams()
  const { t } = useTranslation()
  const dispatch = useDispatch()

  const { data: product, isLoading, isError } = useGetSetByIdQuery(id)

  if (isLoading) return <div className={pageStyles.container}>Загрузка...</div>
  if (isError || !product) return <div className={pageStyles.container}>Сет не найден</div>

  const handleAddToCart = () => {
    dispatch(addItem({
      id: Date.now() + product.id,
      name: product.name,
      emoji: product.emoji,
      price: product.price,
      quantity: 1,
      ingredients: product.ingredients
    }))
  }

  return (
    <div className={pageStyles.container}>
      <Link to="/sets" style={{ marginBottom: '20px', display: 'inline-block' }}>← Назад к сетам</Link>
      
      <div style={{ display: 'flex', gap: '40px', marginTop: '20px' }}>
        <div style={{ fontSize: '120px', background: 'var(--bg-card)', padding: '40px', borderRadius: '24px' }}>
          {product.emoji}
        </div>
        
        <div style={{ flex: 1 }}>
          <h1 className={pageStyles.title}>{product.name}</h1>
          <p style={{ fontSize: '18px', marginBottom: '20px' }}>
            {product.calories} ккал · Белки: {product.protein}г · Жиры: {product.fats}г · Углеводы: {product.carbs}г
          </p>
          
          <div style={{ marginBottom: '20px' }}>
            <h3>Состав:</h3>
            <ul>
              {product.ingredients.map(ingId => (
                <li key={ingId}>{ingId}</li> // Показываем ID ингредиентов (потом заменим на названия)
              ))}
            </ul>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '40px' }}>
            <h2 style={{ fontSize: '32px', margin: 0 }}>{product.price} ₽</h2>
            <button 
              onClick={handleAddToCart}
              style={{ padding: '16px 32px', borderRadius: '50px', background: 'var(--accent)', border: 'none', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              {t('sets.addToCart')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}